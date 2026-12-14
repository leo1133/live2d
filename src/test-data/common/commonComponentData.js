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

  dropdown: {
    selectors: {
      combobox: '[role="combobox"], select',
      listbox: '[role="listbox"]',
      option: '[role="option"]',
    },
  },

  searchFilterBar: {
    selectors: {
      searchInput: 'input[type="search"], input[type="text"][name="q"], input[name="keyword"]',
      clearIcon: 'button[aria-label*="clear" i], button[aria-label*="クリア"], [data-testid="clear-search"]',
      searchButton: 'button:has-text("検索"), button:has-text("Search")',
      clearButton: 'button:has-text("クリア"), button:has-text("Clear")',
    },
  },

  fileUpload: {
    selectors: {
      fileInput: 'input[type="file"]',
      previewImage: 'img[src^="blob:"], img[src^="data:"], [data-testid="upload-preview"] img',
      removeButton: 'button[aria-label*="remove" i], button[aria-label*="削除"], [data-testid="remove-file"]',
    },
  },

  tabBar: {
    selectors: {
      tabList: '[role="tablist"]',
      tab: '[role="tab"]',
    },
  },

  csvExport: {
    selectors: {
      exportButton: 'button:has-text("CSV出力"), button:has-text("Export CSV"), [data-testid="csv-export-btn"]',
    },
  },

  mediaPlayer: {
    selectors: {
      media: "video, audio",
      playButton: 'button[aria-label*="play" i], button[aria-label*="再生"]',
      pauseButton: 'button[aria-label*="pause" i], button[aria-label*="一時停止"]',
    },
  },
};
