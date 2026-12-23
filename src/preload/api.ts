import { ipcRenderer, webFrame } from 'electron';
const IPC_CHANNELS = {
  CONFIG_GET: 'config:get',
  CONFIG_UPDATE: 'config:update',
  DB_EXECUTE: 'db:execute',
  DB_QUERY: 'db:query',
  LOG_WRITE: 'log:write',
  BACKUP_CREATE: 'backup:create',
  BACKUP_RESTORE: 'backup:restore',
  LICENSING_VERIFY: 'licensing:verify',
  PRINTING_RECEIPT: 'printing:receipt',
  PRINTING_HTML: 'printing:html',
  UPDATER_CHECK: 'updater:check',

  // Phase 2 Channels
  AUTH_CHECK_SETUP: 'auth:check_setup',
  AUTH_COMPLETE_SETUP: 'auth:complete_setup',
  AUTH_LOGIN: 'auth:login',
  AUTH_LOGIN_PIN: 'auth:login_pin',
  AUTH_LOGOUT: 'auth:logout',
  AUTH_VERIFY_SESSION: 'auth:verify_session',
  AUTH_CHANGE_PASSWORD: 'auth:change_password',
  AUTH_RECOVER_PASSWORD: 'auth:recover_password',
  AUTH_GET_SECURITY_QUESTION: 'auth:get_security_question',

  USERS_LIST: 'users:list',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_TOGGLE_STATUS: 'users:toggle_status',
  USERS_RESET_PASSWORD: 'users:reset_password',

  ROLES_LIST: 'roles:list',
  PERMISSIONS_LIST: 'permissions:list',

  SETTINGS_GET_SECTION: 'settings:get_section',
  SETTINGS_UPDATE_SECTION: 'settings:update_section',

  AUDIT_LIST: 'audit:list',

  // Phase 3 Inventory Channels
  PRODUCTS_LIST: 'products:list',
  PRODUCTS_GET_BY_ID: 'products:get_by_id',
  PRODUCTS_CREATE: 'products:create',
  PRODUCTS_UPDATE: 'products:update',
  PRODUCTS_ARCHIVE: 'products:archive',
  PRODUCTS_DELETE: 'products:delete',
  PRODUCTS_SEARCH: 'products:search',

  CATEGORIES_LIST: 'categories:list',
  CATEGORIES_CREATE: 'categories:create',
  CATEGORIES_UPDATE: 'categories:update',
  CATEGORIES_DELETE: 'categories:delete',

  BRANDS_LIST: 'brands:list',
  BRANDS_CREATE: 'brands:create',
  BRANDS_UPDATE: 'brands:update',

  UNITS_LIST: 'units:list',
  UNITS_CREATE: 'units:create',

  SUPPLIERS_LIST: 'suppliers:list',
  SUPPLIERS_CREATE: 'suppliers:create',
  SUPPLIERS_UPDATE: 'suppliers:update',
  SUPPLIERS_DELETE: 'suppliers:delete',

  BARCODES_LOOKUP: 'barcodes:lookup',
  BARCODES_ADD_ALTERNATE: 'barcodes:add_alternate',

  STOCK_GET_SUMMARY: 'stock:get_summary',
  STOCK_LIST_MOVEMENTS: 'stock:list_movements',
  STOCK_CREATE_ADJUSTMENT: 'stock:create_adjustment',

  BATCHES_LIST: 'batches:list',
  EXPIRY_LIST: 'expiry:list',

  IMPORT_PRODUCTS: 'import:products',
  EXPORT_PRODUCTS: 'export:products',

  // Phase 4 Purchasing Channels
  PURCHASE_ORDERS_LIST: 'po:list',
  PURCHASE_ORDERS_GET_BY_ID: 'po:get_by_id',
  PURCHASE_ORDERS_CREATE: 'po:create',
  PURCHASE_ORDERS_UPDATE_STATUS: 'po:update_status',

  GOODS_RECEIPTS_CONFIRM: 'gr:confirm',
  DIRECT_PURCHASES_CREATE: 'direct_purchase:create',

  SUPPLIER_INVOICES_LIST: 'supplier_invoices:list',
  PURCHASE_RETURNS_CREATE: 'purchase_returns:create',

  PURCHASING_DASHBOARD_GET: 'purchasing:dashboard_get',

  // Phase 5 POS Channels
  POS_CHECKOUT: 'pos:checkout',
  POS_SALES_LIST: 'pos:sales_list',
  POS_SALES_GET_BY_ID: 'pos:sales_get_by_id',
  POS_HOLD_SALE: 'pos:hold_sale',
  POS_RESUME_SALE: 'pos:resume_sale',
  POS_SUSPENDED_LIST: 'pos:suspended_list',
  POS_SUSPENDED_DELETE: 'pos:suspended_delete',
  POS_REFUND: 'pos:refund',
  POS_SHIFT_GET_ACTIVE: 'pos:shift_get_active',
  POS_SHIFT_OPEN: 'pos:shift_open',
  POS_SHIFT_CLOSE: 'pos:shift_close',
  POS_DAILY_CLOSEOUT_REPORT: 'pos:daily_closeout_report',

  // Phase 6 Reports Channels
  REPORTS_DASHBOARD: 'reports:dashboard',
  REPORTS_SALES: 'reports:sales',
  REPORTS_PRODUCTS: 'reports:products',
  REPORTS_INVENTORY: 'reports:inventory',
  REPORTS_PURCHASING: 'reports:purchasing',
  REPORTS_FINANCIAL: 'reports:financial',
  REPORTS_EXPORT_CSV: 'reports:export_csv',

  // Phase 7 Commercial Channels
  LICENSING_GET_DEVICE_ID: 'licensing:get_device_id',
  LICENSING_GET_INFO: 'licensing:get_info',
  LICENSING_ACTIVATE_FILE: 'licensing:activate_file',
  LICENSING_SELECT_FILE: 'licensing:select_file',
  LICENSING_ACTIVATE_SECRET: 'licensing:activate_secret',

  BACKUP_LIST: 'backup:list',
  BACKUP_CREATE_FULL: 'backup:create_full',
  BACKUP_CREATE_AUTO: 'backup:create_auto',
  BACKUP_RESTORE_FILE: 'backup:restore_file',
  BACKUP_SELECT_FILE: 'backup:select_file',

  MAINTENANCE_VACUUM: 'maintenance:vacuum',
  MAINTENANCE_INTEGRITY_CHECK: 'maintenance:integrity_check',
  MAINTENANCE_DIAGNOSTICS: 'maintenance:diagnostics',

  UPDATER_CHECK_GITHUB: 'updater:check_github',
  UPDATER_DOWNLOAD: 'updater:download',
  UPDATER_INSTALL: 'updater:install',
  UPDATER_STATUS_EVENT: 'updater:status_event',
  SYSTEM_SELECT_DIRECTORY: 'system:select_directory',

  // Debts & Borrowing Channels
  POS_DEBTS_LIST: 'pos:debts_list',
  POS_SETTLE_DEBT: 'pos:settle_debt',

  // Expenses Channels
  EXPENSES_LIST: 'expenses:list',
  EXPENSES_CREATE: 'expenses:create',
  EXPENSES_DELETE: 'expenses:delete',
  EXPENSES_SUMMARY: 'expenses:summary',

  // Cloud Sync Channels
  CLOUD_SYNC_NOW: 'cloud:sync_now',
  CLOUD_GET_CONFIG: 'cloud:get_config',
  CLOUD_UPDATE_CONFIG: 'cloud:update_config',
  CLOUD_GET_SNAPSHOT: 'cloud:get_snapshot',

  // Supabase Multi-Device Sync Channels
  SUPABASE_SYNC_GET_CONFIG: 'supabase_sync:get_config',
  SUPABASE_SYNC_UPDATE_CONFIG: 'supabase_sync:update_config',
  SUPABASE_SYNC_NOW: 'supabase_sync:sync_now',
  SUPABASE_SYNC_GET_REMOTE_META: 'supabase_sync:get_remote_meta',
  SUPABASE_SYNC_EVENT: 'supabase_sync:event',

  // Rates & Exchange
  RATES_GET: 'rates:get',
  RATES_UPDATE: 'rates:update',

  // PlayStation Lounge
  PLAYSTATION_GET_STATE: 'playstation:get_state',
  PLAYSTATION_START_SESSION: 'playstation:start_session',
  PLAYSTATION_STOP_SESSION: 'playstation:stop_session',
  PLAYSTATION_ADD_ITEM: 'playstation:add_item',
  PLAYSTATION_REMOVE_ITEM: 'playstation:remove_item',
  PLAYSTATION_CHECKOUT: 'playstation:checkout',
  PLAYSTATION_SEND_TO_TABLE: 'playstation:send_to_table',

  // Dine-In Tables & Running Tabs
  TABLES_GET_STATE: 'tables:get_state',
  TABLES_CREATE: 'tables:create',
  TABLES_UPDATE: 'tables:update',
  TABLES_DELETE: 'tables:delete',
  TABLES_OPEN_TAB: 'tables:open_tab',
  TABLES_ADD_ITEM: 'tables:add_item',
  TABLES_UPDATE_ITEM_QTY: 'tables:update_item_qty',
  TABLES_REMOVE_ITEM: 'tables:remove_item',
  TABLES_TRANSFER: 'tables:transfer',
  TABLES_MERGE: 'tables:merge',
  TABLES_TRANSFER_TO_PLAYSTATION: 'tables:transfer_to_playstation',
  TABLES_CHECKOUT: 'tables:checkout',
  TABLES_CUSTOMER_LOOKUP: 'tables:customer_lookup',

  // Hookah Lounge
  HOOKAH_GET_FLAVORS: 'hookah:get_flavors',
  HOOKAH_SAVE_FLAVOR: 'hookah:save_flavor',
  HOOKAH_DELETE_FLAVOR: 'hookah:delete_flavor',
} as const;
import {
  ApiResponse,
  UserEntity,
  RoleEntity,
  PermissionEntity,
  AuditLogEntity,
  LoginResult,
  ProductEntity,
  CategoryEntity,
  BrandEntity,
  UnitEntity,
  SupplierEntity,
  InventoryMovementEntity,
  BatchEntity,
  HookahFlavorEntity,
  PurchaseOrderEntity,
  PurchaseOrderItemEntity,
  GoodsReceiptEntity,
  PurchaseReturnEntity,
  SalesOrderEntity,
  SalesOrderItemEntity,
  SuspendedSaleEntity,
  SalesRefundEntity,
  ExpenseEntity,
  POStatus,
  AppConfig,
} from '../shared/types';
import {
  SetupWizardPayloadInput,
  LoginInput,
  PinLoginInput,
  UserCreateInput,
  UserUpdateInput,
  ProductInput,
  CategoryInput,
  BrandInput,
  UnitInput,
  SupplierInput,
  StockAdjustmentInput,
  PurchaseOrderInput,
  GoodsReceivingInput,
  PurchaseReturnInput,
  POSCheckoutInput,
  POSRefundInput,
} from '../shared/validation';

export const api = {
  // Phase 1 Core
  getConfig: (): Promise<ApiResponse<AppConfig>> => ipcRenderer.invoke(IPC_CHANNELS.CONFIG_GET),
  updateConfig: (config: unknown): Promise<ApiResponse<AppConfig>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CONFIG_UPDATE, config),
  writeLog: (level: string, module: string, message: string, details?: unknown) =>
    ipcRenderer.invoke(IPC_CHANNELS.LOG_WRITE, { level, module, message, details }),

  // Phase 2 Auth & Users
  checkSetup: (): Promise<ApiResponse<{ isSetupComplete: boolean }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_CHECK_SETUP),
  completeSetup: (payload: SetupWizardPayloadInput): Promise<ApiResponse<LoginResult>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_COMPLETE_SETUP, payload),
  login: (credentials: LoginInput): Promise<ApiResponse<LoginResult>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGIN, credentials),
  loginPin: (credentials: PinLoginInput): Promise<ApiResponse<LoginResult>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGIN_PIN, credentials),
  logout: (token: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_LOGOUT, token),
  verifySession: (
    token: string,
  ): Promise<ApiResponse<{ user: UserEntity; role: string; permissions: string[] }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_VERIFY_SESSION, token),
  changePassword: (currentPassword: string, newPassword: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_CHANGE_PASSWORD, { currentPassword, newPassword }),
  getSecurityQuestion: (username: string): Promise<ApiResponse<{ question: string }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_GET_SECURITY_QUESTION, username),
  recoverPassword: (
    username: string,
    securityAnswer: string,
    newPassword: string,
  ): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUTH_RECOVER_PASSWORD, {
      username,
      securityAnswer,
      newPassword,
    }),

  getUsers: (): Promise<ApiResponse<(UserEntity & { role_name: string })[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.USERS_LIST),
  getUsersList: (): Promise<ApiResponse<(UserEntity & { role_name: string })[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.USERS_LIST),
  createUser: (user: UserCreateInput, operatorUserId?: string): Promise<ApiResponse<UserEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.USERS_CREATE, user, operatorUserId),
  updateUser: (user: UserUpdateInput, operatorUserId?: string): Promise<ApiResponse<UserEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.USERS_UPDATE, user, operatorUserId),
  toggleUserStatus: (
    targetUserId: string,
    isActive: boolean,
    operatorUserId: string,
  ): Promise<ApiResponse<UserEntity>> =>
    ipcRenderer.invoke(
      IPC_CHANNELS.USERS_TOGGLE_STATUS,
      { targetUserId, isActive },
      operatorUserId,
    ),
  resetUserPassword: (
    targetUserId: string,
    newPassword: string,
    operatorUserId: string,
  ): Promise<ApiResponse> =>
    ipcRenderer.invoke(
      IPC_CHANNELS.USERS_RESET_PASSWORD,
      { targetUserId, newPassword },
      operatorUserId,
    ),

  getRoles: (): Promise<ApiResponse<RoleEntity[]>> => ipcRenderer.invoke(IPC_CHANNELS.ROLES_LIST),
  getPermissions: (): Promise<ApiResponse<PermissionEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PERMISSIONS_LIST),

  getSectionSettings: (category: string): Promise<ApiResponse<Record<string, string>>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET_SECTION, category),
  updateSectionSettings: (
    category: string,
    values: Record<string, string>,
  ): Promise<ApiResponse<Record<string, string>>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE_SECTION, category, values),

  getAuditLogs: (limit?: number): Promise<ApiResponse<AuditLogEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.AUDIT_LIST, limit),

  // Phase 3 Inventory APIs
  searchProducts: (
    query: string,
    limit?: number,
    offset?: number,
  ): Promise<ApiResponse<ProductEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRODUCTS_SEARCH, query, limit, offset),
  getProductById: (id: string): Promise<ApiResponse<ProductEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRODUCTS_GET_BY_ID, id),
  lookupBarcode: (barcode: string): Promise<ApiResponse<ProductEntity | null>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BARCODES_LOOKUP, barcode),
  createProduct: (payload: ProductInput, userId?: string): Promise<ApiResponse<ProductEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRODUCTS_CREATE, payload, userId),
  updateProduct: (
    payload: Partial<ProductInput> & { id: string },
    userId?: string,
  ): Promise<ApiResponse<ProductEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRODUCTS_UPDATE, payload, userId),
  archiveProduct: (id: string, userId?: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRODUCTS_ARCHIVE, id, userId),
  deleteProduct: (id: string, userId?: string): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.PRODUCTS_DELETE, id, userId),

  getCategories: (): Promise<ApiResponse<CategoryEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CATEGORIES_LIST),
  createCategory: (payload: CategoryInput): Promise<ApiResponse<CategoryEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CATEGORIES_CREATE, payload),
  updateCategory: (
    payload: Partial<CategoryInput> & { id: string },
  ): Promise<ApiResponse<CategoryEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CATEGORIES_UPDATE, payload),
  deleteCategory: (id: string, forceDeleteProducts?: boolean): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.CATEGORIES_DELETE, id, forceDeleteProducts),

  getBrands: (): Promise<ApiResponse<BrandEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BRANDS_LIST),
  createBrand: (payload: BrandInput): Promise<ApiResponse<BrandEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BRANDS_CREATE, payload),

  getUnits: (): Promise<ApiResponse<UnitEntity[]>> => ipcRenderer.invoke(IPC_CHANNELS.UNITS_LIST),
  createUnit: (payload: UnitInput): Promise<ApiResponse<UnitEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.UNITS_CREATE, payload),

  getSuppliers: (): Promise<ApiResponse<SupplierEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SUPPLIERS_LIST),
  createSupplier: (payload: SupplierInput): Promise<ApiResponse<SupplierEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SUPPLIERS_CREATE, payload),
  deleteSupplier: (id: string): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SUPPLIERS_DELETE, id),

  getStockSummary: (): Promise<
    ApiResponse<{
      totalProducts: number;
      totalStockQty: number;
      totalCostValue: number;
      totalSellingValue: number;
      lowStockCount: number;
      outOfStockCount: number;
      expiredCount: number;
      expiringSoonCount: number;
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.STOCK_GET_SUMMARY),

  getStockMovements: (
    productId?: string,
    limit?: number,
  ): Promise<ApiResponse<InventoryMovementEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.STOCK_LIST_MOVEMENTS, productId, limit),
  createStockAdjustment: (
    payload: StockAdjustmentInput,
    userId?: string,
  ): Promise<ApiResponse<InventoryMovementEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.STOCK_CREATE_ADJUSTMENT, payload, userId),

  getBatches: (productId: string): Promise<ApiResponse<BatchEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BATCHES_LIST, productId),
  getExpiringBatches: (daysWindow?: number): Promise<ApiResponse<BatchEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.EXPIRY_LIST, daysWindow),

  importProducts: (
    rows: unknown[],
    userId?: string,
  ): Promise<
    ApiResponse<{
      total: number;
      imported: number;
      failed: number;
      errors: { row: number; error: string }[];
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.IMPORT_PRODUCTS, rows, userId),
  exportProducts: (query?: string, includeCost?: boolean): Promise<ApiResponse<string>> =>
    ipcRenderer.invoke(IPC_CHANNELS.EXPORT_PRODUCTS, query, includeCost),

  // Phase 4 Purchasing APIs
  getPurchaseOrders: (
    query?: string,
    status?: string,
  ): Promise<ApiResponse<(PurchaseOrderEntity & { supplier_name?: string })[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PURCHASE_ORDERS_LIST, query, status),
  getPurchaseOrderById: (
    id: string,
  ): Promise<ApiResponse<PurchaseOrderEntity & { items: PurchaseOrderItemEntity[] }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PURCHASE_ORDERS_GET_BY_ID, id),
  createPurchaseOrder: (
    payload: PurchaseOrderInput,
    userId?: string,
  ): Promise<ApiResponse<PurchaseOrderEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PURCHASE_ORDERS_CREATE, payload, userId),
  updatePurchaseOrderStatus: (
    id: string,
    toStatus: POStatus,
    notes?: string,
  ): Promise<ApiResponse> =>
    ipcRenderer.invoke(IPC_CHANNELS.PURCHASE_ORDERS_UPDATE_STATUS, { id, toStatus, notes }),

  confirmGoodsReceipt: (
    payload: GoodsReceivingInput,
    userId?: string,
  ): Promise<ApiResponse<GoodsReceiptEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.GOODS_RECEIPTS_CONFIRM, payload, userId),

  createPurchaseReturn: (
    payload: PurchaseReturnInput,
    userId?: string,
  ): Promise<ApiResponse<PurchaseReturnEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PURCHASE_RETURNS_CREATE, payload, userId),

  getPurchasingDashboard: (): Promise<
    ApiResponse<{
      draftsCount: number;
      awaitingApprovalCount: number;
      orderedCount: number;
      overdueCount: number;
      monthlyPurchasesTotal: number;
      topSuppliers: { name: string; total_purchases: number }[];
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.PURCHASING_DASHBOARD_GET),

  // Phase 5 POS APIs
  posCheckout: (
    payload: POSCheckoutInput,
    cashierId?: string,
  ): Promise<ApiResponse<SalesOrderEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_CHECKOUT, payload, cashierId),
  getSalesList: (query?: string): Promise<ApiResponse<SalesOrderEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_SALES_LIST, query),
  getSaleById: (
    id: string,
  ): Promise<ApiResponse<SalesOrderEntity & { items: SalesOrderItemEntity[] }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_SALES_GET_BY_ID, id),
  posHoldSale: (payload: unknown, cashierId?: string): Promise<ApiResponse<SuspendedSaleEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_HOLD_SALE, payload, cashierId),
  getSuspendedSales: (): Promise<ApiResponse<SuspendedSaleEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_SUSPENDED_LIST),
  resumeSuspendedSale: (
    id: string,
  ): Promise<ApiResponse<{ sale: SuspendedSaleEntity; items: unknown[] }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_RESUME_SALE, id),
  posRefund: (payload: POSRefundInput, userId?: string): Promise<ApiResponse<SalesRefundEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_REFUND, payload, userId),
  getDailyCloseoutReport: (dateStr?: string): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_DAILY_CLOSEOUT_REPORT, dateStr),
  closeDailyShift: (payload: { actualCashUsd?: number; actualCashLbp?: number; notes?: string }): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_SHIFT_CLOSE, payload),

  // Phase 6 Reports APIs
  getReportsDashboard: (options: unknown): Promise<ApiResponse<unknown>> =>
    ipcRenderer.invoke(IPC_CHANNELS.REPORTS_DASHBOARD, options),
  getSalesReport: (options: unknown): Promise<ApiResponse<unknown[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.REPORTS_SALES, options),
  getProductReport: (options: unknown): Promise<ApiResponse<unknown[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.REPORTS_PRODUCTS, options),
  getInventoryReport: (options: unknown): Promise<ApiResponse<unknown[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.REPORTS_INVENTORY, options),
  getFinancialReport: (
    options: unknown,
  ): Promise<
    ApiResponse<{
      revenue: number;
      cogs: number;
      grossProfit: number;
      expenses: number;
      netProfit: number;
      profitMarginPercent: number;
      taxCollected: number;
      discountsGiven: number;
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.REPORTS_FINANCIAL, options),
  exportReportCsv: (data: Record<string, unknown>[]): Promise<ApiResponse<string>> =>
    ipcRenderer.invoke(IPC_CHANNELS.REPORTS_EXPORT_CSV, data),

  // Phase 7 Commercial APIs
  getDeviceFingerprint: (): Promise<ApiResponse<string>> =>
    ipcRenderer.invoke(IPC_CHANNELS.LICENSING_GET_DEVICE_ID),
  getActiveLicense: (): Promise<ApiResponse<unknown>> =>
    ipcRenderer.invoke(IPC_CHANNELS.LICENSING_GET_INFO),
  activateLicenseFile: (payloadStr: string): Promise<ApiResponse<unknown>> =>
    ipcRenderer.invoke(IPC_CHANNELS.LICENSING_ACTIVATE_FILE, payloadStr),
  selectLicenseFile: (): Promise<ApiResponse<string | null>> =>
    ipcRenderer.invoke(IPC_CHANNELS.LICENSING_SELECT_FILE),
  activateWithSecretKey: (secretKey: string): Promise<ApiResponse<unknown>> =>
    ipcRenderer.invoke(IPC_CHANNELS.LICENSING_ACTIVATE_SECRET, secretKey),

  getBackupsList: (): Promise<ApiResponse<unknown[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_LIST),
  createFullBackup: (folder: string): Promise<ApiResponse<unknown>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_CREATE_FULL, folder),
  createAutoBackup: (folder: string, retention?: number): Promise<ApiResponse<unknown>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_CREATE_AUTO, folder, retention),
  selectBackupFile: (): Promise<ApiResponse<string | null>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_SELECT_FILE),
  restoreBackupFile: (filePath: string): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.BACKUP_RESTORE_FILE, filePath),

  runVacuum: (): Promise<ApiResponse> => ipcRenderer.invoke(IPC_CHANNELS.MAINTENANCE_VACUUM),
  runIntegrityCheck: (): Promise<ApiResponse<{ status: string; result: string }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.MAINTENANCE_INTEGRITY_CHECK),
  getDiagnosticsMetrics: (): Promise<
    ApiResponse<{
      appVersion: string;
      electronVersion: string;
      nodeVersion: string;
      sqliteVersion: string;
      osPlatform: string;
      osRelease: string;
      totalMemoryMB: number;
      freeMemoryMB: number;
      productCount: number;
      salesCount: number;
      purchaseCount: number;
      lastBackupDate?: string | null;
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.MAINTENANCE_DIAGNOSTICS),

  checkForUpdatesGithub: (): Promise<
    ApiResponse<{
      hasUpdate: boolean;
      currentVersion: string;
      latestVersion: string;
      releaseNotes?: string;
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.UPDATER_CHECK_GITHUB),

  downloadUpdate: (): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.UPDATER_DOWNLOAD),

  installUpdate: (): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.UPDATER_INSTALL),

  onUpdateStatus: (callback: (payload: any) => void): (() => void) => {
    const handler = (_event: any, data: any) => callback(data);
    ipcRenderer.on(IPC_CHANNELS.UPDATER_STATUS_EVENT, handler);
    return () => {
      ipcRenderer.removeListener(IPC_CHANNELS.UPDATER_STATUS_EVENT, handler);
    };
  },

  selectDirectory: (): Promise<ApiResponse<string | null>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_SELECT_DIRECTORY),

  // Debts & Borrowing
  getDebtsList: (query?: string): Promise<ApiResponse<SalesOrderEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_DEBTS_LIST, query),
  settleDebt: (payload: {
    saleId: string;
    amount: number;
    paymentMethod?: string;
    notes?: string;
  }): Promise<ApiResponse<SalesOrderEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.POS_SETTLE_DEBT, payload),

  // Operational Expenses
  getExpenses: (options?: {
    startDate?: string;
    endDate?: string;
    category?: string;
    limit?: number;
  }): Promise<ApiResponse<ExpenseEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.EXPENSES_LIST, options),
  createExpense: (payload: unknown): Promise<ApiResponse<ExpenseEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.EXPENSES_CREATE, payload),
  deleteExpense: (id: string): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.EXPENSES_DELETE, id),
  getExpenseSummary: (
    startDate?: string,
    endDate?: string,
  ): Promise<
    ApiResponse<{
      total: number;
      byCategory: { category: string; total: number; count: number }[];
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.EXPENSES_SUMMARY, startDate, endDate),

  // Cloud Sync API
  getCloudSyncConfig: (): Promise<ApiResponse<{
    enabled: boolean;
    syncUrl: string;
    syncKey: string;
    lastSyncAt: string | null;
    lastStatus: string | null;
  }>> => ipcRenderer.invoke(IPC_CHANNELS.CLOUD_GET_CONFIG),
  updateCloudSyncConfig: (config: {
    enabled: boolean;
    syncUrl: string;
    syncKey: string;
  }): Promise<ApiResponse<boolean>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CLOUD_UPDATE_CONFIG, config),
  syncCloudNow: (): Promise<ApiResponse<{ success: boolean; message: string; timestamp?: string }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CLOUD_SYNC_NOW),
  getCloudSnapshot: (): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.CLOUD_GET_SNAPSHOT),

  // Supabase Multi-Device Cloud Sync
  getSupabaseSyncConfig: (): Promise<
    ApiResponse<{
      enabled: boolean;
      role: 'store' | 'manager';
      supabaseUrl: string;
      supabaseKey: string;
      autoSyncIntervalMinutes: number;
      lastSyncAt: string | null;
      lastStatus: string | null;
      remoteMeta?: any;
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.SUPABASE_SYNC_GET_CONFIG),
  updateSupabaseSyncConfig: (config: {
    enabled?: boolean;
    role?: 'store' | 'manager';
    supabaseUrl?: string;
    supabaseKey?: string;
    autoSyncIntervalMinutes?: number;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SUPABASE_SYNC_UPDATE_CONFIG, config),
  syncSupabaseNow: (): Promise<
    ApiResponse<{ success: boolean; message: string; timestamp?: string; remoteMeta?: any }>
  > => ipcRenderer.invoke(IPC_CHANNELS.SUPABASE_SYNC_NOW),
  getSupabaseRemoteMeta: (): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.SUPABASE_SYNC_GET_REMOTE_META),
  onSupabaseSyncEvent: (
    callback: (payload: { success: boolean; totalMerged?: number; timestamp?: string }) => void,
  ): (() => void) => {
    const handler = (_: any, data: any) => callback(data);
    ipcRenderer.on(IPC_CHANNELS.SUPABASE_SYNC_EVENT, handler);
    return () => ipcRenderer.removeListener(IPC_CHANNELS.SUPABASE_SYNC_EVENT, handler);
  },

  // Rates & Exchange
  getRates: (): Promise<ApiResponse<{ usdToLbpRate: number; ratePerPlayerHourLbp: number }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.RATES_GET),
  updateRates: (payload: {
    usdToLbpRate?: number;
    ratePerPlayerHourLbp?: number;
  }): Promise<ApiResponse<{ usdToLbpRate: number; ratePerPlayerHourLbp: number }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.RATES_UPDATE, payload),

  // PlayStation Lounge
  getPlaystationState: (): Promise<
    ApiResponse<{
      stations: any[];
      activeSessions: any[];
      rates: { usdToLbpRate: number; ratePerPlayerHourLbp: number };
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_GET_STATE),
  startPlaystationSession: (payload: {
    stationId: string;
    playersCount: number;
    customHourlyRateLbp?: number;
    notes?: string;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_START_SESSION, payload),
  stopPlaystationSession: (sessionId: string): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_STOP_SESSION, sessionId),
  addPlaystationItem: (payload: {
    sessionId: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPriceUsd: number;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_ADD_ITEM, payload),
  removePlaystationItem: (itemId: string): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_REMOVE_ITEM, itemId),
  checkoutPlaystationSession: (payload: {
    sessionId: string;
    paidUsd: number;
    paidLbp: number;
    changeUsd: number;
    changeLbp: number;
    customGamingLbp?: number;
    customGamingUsd?: number;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_CHECKOUT, payload),

  // Dine-In Tables & Running Tabs
  getTablesState: (): Promise<
    ApiResponse<{
      tablesWithTabs: Array<{
        table: {
          id: string;
          name: string;
          capacity: number;
          display_order: number;
          is_active: number;
          created_at: string;
        };
        activeTab: {
          id: string;
          table_id: string;
          table_name: string;
          customer_name?: string | null;
          customer_phone?: string | null;
          opened_at: string;
          closed_at?: string | null;
          status: string;
          notes?: string | null;
          created_at: string;
          updated_at: string;
          items: Array<{
            id: string;
            tab_id: string;
            product_id: string;
            product_name: string;
            quantity: number;
            unit_price_usd: number;
            line_total_usd: number;
            notes?: string;
          }>;
          total_usd: number;
          total_lbp: number;
          elapsed_seconds: number;
        } | null;
      }>;
      rates: { usdToLbpRate: number };
    }>
  > => ipcRenderer.invoke(IPC_CHANNELS.TABLES_GET_STATE),
  createTable: (payload: { name: string; capacity?: number }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_CREATE, payload),
  updateTable: (payload: { id: string; name: string; capacity?: number }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_UPDATE, payload),
  deleteTable: (id: string): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_DELETE, id),
  openTableTab: (payload: {
    tableId: string;
    customerName?: string;
    customerPhone?: string;
    notes?: string;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_OPEN_TAB, payload),
  addTableItem: (payload: {
    tabId: string;
    productId: string;
    productName: string;
    quantity: number;
    unitPriceUsd: number;
    notes?: string;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_ADD_ITEM, payload),
  updateTableItemQty: (payload: { itemId: string; quantity: number }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_UPDATE_ITEM_QTY, payload),
  removeTableItem: (itemId: string): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_REMOVE_ITEM, itemId),
  transferTable: (payload: { sourceTableId: string; targetTableId: string }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_TRANSFER, payload),
  lookupCustomerByPhone: (phone: string): Promise<ApiResponse<{ found: boolean; name?: string; phone?: string }>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_CUSTOMER_LOOKUP, phone),
  checkoutTableTab: (payload: any): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_CHECKOUT, payload),
  mergeTables: (payload: { sourceTableId: string; targetTableId: string }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_MERGE, payload),
  transferTableToPlaystation: (payload: {
    tableId: string;
    stationId: string;
    playersCount?: number;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.TABLES_TRANSFER_TO_PLAYSTATION, payload),
  sendPlaystationSessionToTable: (payload: {
    sessionId: string;
    tableId: string;
    customGamingLbp?: number;
    customGamingUsd?: number;
  }): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.PLAYSTATION_SEND_TO_TABLE, payload),

  // Hookah Lounge APIs
  getHookahFlavors: (onlyActive?: boolean): Promise<ApiResponse<HookahFlavorEntity[]>> =>
    ipcRenderer.invoke(IPC_CHANNELS.HOOKAH_GET_FLAVORS, onlyActive),
  saveHookahFlavor: (payload: Partial<HookahFlavorEntity>): Promise<ApiResponse<HookahFlavorEntity>> =>
    ipcRenderer.invoke(IPC_CHANNELS.HOOKAH_SAVE_FLAVOR, payload),
  deleteHookahFlavor: (id: string): Promise<ApiResponse<any>> =>
    ipcRenderer.invoke(IPC_CHANNELS.HOOKAH_DELETE_FLAVOR, id),

  // Thermal Receipt Printing (Dedicated 80mm/58mm Electron Print Window)
  printThermalHtml: (payload: {
    html: string;
    widthMm?: number;
    dir?: 'rtl' | 'ltr';
  }): Promise<ApiResponse<boolean>> => ipcRenderer.invoke(IPC_CHANNELS.PRINTING_HTML, payload),

  // Zoom controls
  setZoomFactor: (factor: number): void => {
    try {
      webFrame.setZoomFactor(factor);
    } catch (err) {
      console.error('Failed to set zoom factor', err);
    }
  },
  getZoomFactor: (): number => {
    try {
      return webFrame.getZoomFactor();
    } catch {
      return 1.0;
    }
  },
};

export type WindowApi = typeof api;
