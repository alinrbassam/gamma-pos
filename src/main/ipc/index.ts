import { ipcMain, dialog, BrowserWindow } from 'electron';
import { DatabaseConnection } from '../database/connection';
import { ConfigService } from '../services/config.service';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';
import { SettingsService } from '../services/settings.service';
import { BusinessRepository } from '../database/repositories/business.repository';
import { AuditRepository } from '../database/repositories/audit.repository';
import { registerInventoryIpcHandlers } from './inventory.ipc';
import { registerPurchasingIpcHandlers } from './purchasing.ipc';
import { registerPOSIpcHandlers } from './pos.ipc';
import { registerReportsIpcHandlers } from './reports.ipc';
import { registerCommercialIpcHandlers } from './commercial.ipc';
import { registerExpenseIpcHandlers } from './expense.ipc';
import { registerCafeteriaAndPlaystationIpcHandlers } from './cafeteria-playstation.ipc';
import { registerTablesIpcHandlers } from './tables.ipc';
import { registerHookahIpcHandlers } from './hookah.ipc';
import { IPC_CHANNELS } from '../../shared/ipc/channels';
import { ApiResponse } from '../../shared/types';
import {
  LoginSchema,
  PinLoginSchema,
  SetupWizardPayloadSchema,
  UserCreateSchema,
  UserUpdateSchema,
  AppConfigInput,
} from '../../shared/validation';
import { logger } from '../services/logger.service';

export function registerIpcHandlers(): void {
  logger.info('IPC', 'Registering Main process IPC channels');

  const db = DatabaseConnection.getInstance().getDatabase();
  const configService = ConfigService.getInstance();
  const authService = new AuthService(db);
  authService.ensureDefaultSetup();
  const userService = new UserService(db);
  const settingsService = new SettingsService(db);
  const auditRepo = new AuditRepository(db);
  const businessRepo = new BusinessRepository(db);

  // Core Config
  ipcMain.handle(IPC_CHANNELS.CONFIG_GET, async () => {
    const cfg = configService.getConfig();
    try {
      const activeBiz = businessRepo.getActiveBusiness();
      if (activeBiz?.name) {
        cfg.businessName = activeBiz.name;
      }
      if (activeBiz?.address) {
        cfg.address = activeBiz.address;
      }
      if (activeBiz?.phone) {
        cfg.phone = activeBiz.phone;
      }
    } catch {
      // fallback
    }
    return {
      success: true,
      data: cfg,
    };
  });

  ipcMain.handle(IPC_CHANNELS.LOG_WRITE, async (_, payload: any) => {
    logger.log(payload.level, payload.module, payload.message, payload.details);
    return { success: true };
  });

  ipcMain.handle('system:select_directory', async (): Promise<ApiResponse<string | null>> => {
    try {
      const focusedWindow = BrowserWindow.getFocusedWindow();
      if (!focusedWindow) {
        return { success: false, error: { code: 'NO_WINDOW', message: 'No focused window found' } };
      }
      const result = await dialog.showOpenDialog(focusedWindow, {
        title: 'Select Backup Directory',
        properties: ['openDirectory', 'createDirectory'],
      });
      if (result.canceled || result.filePaths.length === 0) {
        return { success: true, data: null };
      }
      return { success: true, data: result.filePaths[0] };
    } catch (err) {
      logger.error('IPC', 'Error selecting directory', err);
      return { success: false, error: { code: 'SELECT_DIR_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.CONFIG_UPDATE, async (_, newConfig) => {
    try {
      configService.updateConfig(newConfig as AppConfigInput);
      return { success: true, data: configService.getConfig() };
    } catch (err) {
      return { success: false, error: { code: 'CONFIG_ERROR', message: (err as Error).message } };
    }
  });

  // Auth IPC
  ipcMain.handle(IPC_CHANNELS.AUTH_CHECK_SETUP, async (): Promise<ApiResponse<{ isSetupComplete: boolean }>> => {
    return { success: true, data: { isSetupComplete: authService.isSetupComplete() } };
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_COMPLETE_SETUP, async (_, payload: unknown): Promise<ApiResponse> => {
    try {
      const parsed = SetupWizardPayloadSchema.parse(payload);
      const res = authService.completeSetupWizard(parsed);
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'SETUP_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGIN, async (_, credentials: unknown): Promise<ApiResponse> => {
    try {
      const parsed = LoginSchema.parse(credentials);
      const res = authService.login(parsed);
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'AUTH_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGIN_PIN, async (_, credentials: unknown): Promise<ApiResponse> => {
    try {
      const parsed = PinLoginSchema.parse(credentials);
      const res = authService.loginWithPin(parsed);
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'AUTH_PIN_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_LOGOUT, async (_, token: string): Promise<ApiResponse> => {
    try {
      authService.logout(token);
      return { success: true };
    } catch (err) {
      return { success: false, error: { code: 'LOGOUT_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_VERIFY_SESSION, async (_, token: string): Promise<ApiResponse> => {
    const session = authService.verifySession(token);
    if (!session) {
      return { success: false, error: { code: 'UNAUTHORIZED', message: 'Session expired' } };
    }
    return { success: true, data: session };
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_GET_SECURITY_QUESTION, async (_, username: string): Promise<ApiResponse> => {
    const question = authService.getSecurityQuestion(username);
    if (!question) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Security question not found' } };
    }
    return { success: true, data: { question } };
  });

  ipcMain.handle(IPC_CHANNELS.AUTH_RECOVER_PASSWORD, async (_, payload: { username: string; securityAnswer: string; newPassword: string }): Promise<ApiResponse> => {
    try {
      authService.recoverPassword(payload.username, payload.securityAnswer, payload.newPassword);
      return { success: true };
    } catch (err) {
      return { success: false, error: { code: 'RECOVERY_ERROR', message: (err as Error).message } };
    }
  });

  // Users IPC
  ipcMain.handle(IPC_CHANNELS.USERS_LIST, async (): Promise<ApiResponse> => {
    return { success: true, data: userService.listUsers() };
  });

  ipcMain.handle(IPC_CHANNELS.USERS_CREATE, async (_, payload: unknown, operatorUserId?: string): Promise<ApiResponse> => {
    try {
      const parsed = UserCreateSchema.parse(payload);
      const res = userService.createUser(parsed, operatorUserId || 'system');
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'USER_CREATE_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.USERS_UPDATE, async (_, payload: unknown, operatorUserId?: string): Promise<ApiResponse> => {
    try {
      const parsed = UserUpdateSchema.parse(payload);
      const res = userService.updateUser(parsed, operatorUserId || 'system');
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'USER_UPDATE_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.USERS_TOGGLE_STATUS, async (_, payload: { targetUserId: string; isActive: boolean }, operatorUserId: string): Promise<ApiResponse> => {
    try {
      const res = userService.toggleUserStatus(payload.targetUserId, payload.isActive, operatorUserId);
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'USER_STATUS_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.USERS_RESET_PASSWORD, async (_, payload: { targetUserId: string; newPassword: string }, operatorUserId: string): Promise<ApiResponse> => {
    try {
      userService.resetUserPassword(payload.targetUserId, payload.newPassword, operatorUserId);
      return { success: true };
    } catch (err) {
      return { success: false, error: { code: 'USER_RESET_ERROR', message: (err as Error).message } };
    }
  });

  ipcMain.handle(IPC_CHANNELS.ROLES_LIST, async (): Promise<ApiResponse> => {
    return { success: true, data: userService.listRoles() };
  });

  ipcMain.handle(IPC_CHANNELS.PERMISSIONS_LIST, async (): Promise<ApiResponse> => {
    return { success: true, data: userService.listPermissions() };
  });

  // Settings IPC
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET_SECTION, async (_, category: string): Promise<ApiResponse> => {
    return { success: true, data: settingsService.getSectionSettings(category) };
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE_SECTION, async (_, category: string, values: Record<string, string>, userId?: string): Promise<ApiResponse> => {
    try {
      const res = settingsService.updateSectionSettings(category, values, userId);
      if ((category === 'general' || category === 'business') && values.name) {
        try {
          configService.updateConfig({ businessName: values.name });
        } catch {
          // ignore
        }
      }
      return { success: true, data: res };
    } catch (err) {
      return { success: false, error: { code: 'SETTINGS_UPDATE_ERROR', message: (err as Error).message } };
    }
  });

  // Audit Logs IPC
  ipcMain.handle(IPC_CHANNELS.AUDIT_LIST, async (_, limit?: number): Promise<ApiResponse> => {
    return { success: true, data: auditRepo.getLogs(limit || 100) };
  });

  // Dedicated 80mm/58mm Thermal Receipt Printing IPC (zero-margin, full-width, crisp black)
  ipcMain.handle(
    IPC_CHANNELS.PRINTING_HTML,
    async (
      _,
      payload: { html: string; widthMm?: number; dir?: 'rtl' | 'ltr' },
    ): Promise<ApiResponse<boolean>> => {
      const widthMm = payload?.widthMm === 58 ? 58 : 80;
      const printableMm = widthMm === 58 ? 52 : 74;
      const dir = payload?.dir === 'rtl' ? 'rtl' : 'ltr';
      const winWidthPx = Math.round(widthMm * 3.7795);

      const fullHtml = `<!DOCTYPE html>
<html dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <style>
    @page {
      size: ${widthMm}mm auto;
      margin: 0mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: ${printableMm}mm;
      background: #ffffff;
      color: #000000;
      font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
      font-size: 13px;
      line-height: 1.35;
      font-weight: 600;
    }
    body {
      padding: 1.5mm 1mm 4mm 1mm;
    }
    .banner {
      background: #000000;
      color: #ffffff;
      text-align: center;
      padding: 6px 8px;
      font-size: 20px;
      font-weight: 900;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .sub-center {
      text-align: center;
      font-size: 12px;
      font-weight: 700;
      margin: 2px 0;
    }
    .order-badge {
      border-top: 2px solid #000000;
      border-bottom: 2px solid #000000;
      text-align: center;
      font-size: 13px;
      font-weight: 900;
      padding: 4px 0;
      margin: 6px 0;
      letter-spacing: 0.4px;
    }
    .meta {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 6px;
      font-size: 12px;
    }
    .meta td {
      padding: 1.5px 0;
    }
    .meta td:last-child {
      text-align: ${dir === 'rtl' ? 'left' : 'right'};
      font-weight: 800;
    }
    .items {
      width: 100%;
      border-collapse: collapse;
      margin: 4px 0 6px 0;
      font-size: 13px;
    }
    .items thead th {
      border-top: 2px solid #000000;
      border-bottom: 2px solid #000000;
      padding: 4px 0;
      font-size: 12px;
      font-weight: 900;
      text-align: ${dir === 'rtl' ? 'right' : 'left'};
    }
    .items thead th.qty, .items tbody td.qty {
      text-align: center;
      width: 18%;
    }
    .items thead th.amt, .items tbody td.amt {
      text-align: ${dir === 'rtl' ? 'left' : 'right'};
      white-space: nowrap;
      width: 36%;
    }
    .items tbody td {
      padding: 5px 0;
      border-bottom: 1px dashed #000000;
      vertical-align: top;
    }
    .item-name {
      font-weight: 800;
      font-size: 13px;
    }
    .item-unit {
      font-size: 11px;
      font-weight: 600;
    }
    .total-box {
      border-top: 2px solid #000000;
      border-bottom: 2px solid #000000;
      padding: 6px 0;
      margin: 6px 0;
    }
    .row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin: 2px 0;
      font-size: 13px;
    }
    .row.grand {
      font-size: 18px;
      font-weight: 900;
      margin: 4px 0;
    }
    .dashed-top {
      border-top: 1px dashed #000000;
      padding-top: 4px;
      margin-top: 4px;
    }
    .footer {
      text-align: center;
      margin-top: 8px;
      font-size: 12px;
      font-weight: 700;
    }
    .stars {
      letter-spacing: 6px;
      font-size: 11px;
      margin-bottom: 3px;
    }
  </style>
</head>
<body>${payload.html || ''}</body>
</html>`;

      return new Promise((resolve) => {
        const printWin = new BrowserWindow({
          show: false,
          width: winWidthPx,
          height: 900,
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
          },
        });

        printWin.webContents.once('did-finish-load', async () => {
          try {
            const contentHeightPx: number = await printWin.webContents.executeJavaScript(
              'Math.ceil(document.body.scrollHeight)',
            );
            // Convert CSS px (96dpi) to microns (1px = 264.583 microns) + small bottom feed margin
            const heightMicrons = Math.max(60000, Math.ceil(contentHeightPx * 264.583) + 12000);

            printWin.webContents.print(
              {
                silent: false,
                printBackground: true,
                margins: { marginType: 'none' },
                pageSize: {
                  width: widthMm * 1000,
                  height: heightMicrons,
                },
              },
              (success, failureReason) => {
                if (!printWin.isDestroyed()) printWin.close();
                if (success) {
                  resolve({ success: true, data: true });
                } else {
                  resolve({
                    success: false,
                    error: { code: 'PRINT_FAILED', message: failureReason || 'Print cancelled' },
                  });
                }
              },
            );
          } catch (err) {
            if (!printWin.isDestroyed()) printWin.close();
            resolve({
              success: false,
              error: { code: 'PRINT_ERROR', message: (err as Error).message },
            });
          }
        });

        printWin
          .loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(fullHtml)}`)
          .catch((err) => {
            if (!printWin.isDestroyed()) printWin.close();
            resolve({
              success: false,
              error: { code: 'PRINT_LOAD_ERROR', message: (err as Error).message },
            });
          });
      });
    },
  );

  // Sub-Handlers Registration
  registerInventoryIpcHandlers(db);
  registerPurchasingIpcHandlers(db);
  registerPOSIpcHandlers(db);
  registerReportsIpcHandlers(db);
  registerCommercialIpcHandlers(db);
  registerExpenseIpcHandlers(db);
  registerCafeteriaAndPlaystationIpcHandlers(db);
  registerTablesIpcHandlers(db);
  registerHookahIpcHandlers(db);

  logger.info('IPC', 'All IPC handlers registered successfully');
}
