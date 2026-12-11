/**
 * Selectors & Labels dùng chung cho các UI Components (Pagination, Breadcrumb, ConfirmModal)
 * Tuân thủ Guardrail #9: Zero Raw Selectors trong Component/POM.
 */

export const commonComponentData = {
  timeouts: {
    visibility: 5000,
    navigation: 15000,
  },

  pagination: {
    selectors: {
      container: 'nav[data-slot="pagination"], nav[aria-label="pagination" i], .pagination',
      prevButton: 'button[aria-label="前のページへ"], button[aria-label="Previous Page"], button:has-text("<<前"), button:has-text("前へ")',
      nextButton: 'button[aria-label="次のページへ"], button[aria-label="Next Page"], button:has-text("次>>"), button:has-text("次へ")',
      firstButton: 'button[aria-label="最初のページへ"], button[aria-label="First Page"]',
      lastButton: 'button[aria-label="最後のページへ"], button[aria-label="Last Page"]',
      activePage: 'button[aria-current="page"], button[data-active="true"], .active',
    },
  },

  breadcrumb: {
    selectors: {
      container: 'nav[aria-label="breadcrumb" i], .breadcrumb, [data-slot="breadcrumb"]',
      homeLink: 'a[href="/"], a:has-text("ホーム"), a:has-text("Home")',
    },
  },

  confirmModal: {
    selectors: {
      dialog: '[role="dialog"], [role="alertdialog"], .modal',
      confirmButton: 'button:has-text("削除"), button:has-text("確認"), button:has-text("OK"), button:has-text("はい"), button:has-text("変更")',
      cancelButton: 'button:has-text("キャンセル"), button:has-text("Cancel"), button:has-text("いいえ")',
      closeButton: 'button[aria-label="Close"], button[aria-label="閉じる"]',
    },
  },

  dataTable: {
    selectors: {
      table: 'table, [data-testid="data-table"]',
      headers: "thead th",
      rows: "tbody tr",
      cell: "td",
      emptyState: '[data-testid="empty-state"], .empty-state',
    },
    emptyText: "一致する検索結果はありません。",
  },

  toast: {
    selectors: {
      container: '[role="status"], [data-sonner-toast], .toast-message, .Toastify__toast',
      errorAlert: '[role="alert"], .error-message, .text-destructive',
    },
  },

  datePicker: {
    selectors: {
      calendarPopup: '[role="dialog"] [role="grid"], [data-slot="calendar"], .react-datepicker, .rdp',
      prevMonthBtn: 'button[aria-label*="Previous" i], button[aria-label*="前" i]',
      nextMonthBtn: 'button[aria-label*="Next" i], button[aria-label*="次" i]',
    },
  },
};
