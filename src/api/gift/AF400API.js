import { HTTP_STATUS_CODE } from "../../utils/constants.js";
import { ENDPOINTS, getApiBaseUrl } from "../../config/endpoint.js";

/**
 * API Client cho AF400 (GET/POST/PATCH/DELETE /gift/category/ & PUT /gift/category/sort-order/{category_id})
 */
export class AF400API {
  constructor(request) {
    this.request = request;
    this.baseUrl = getApiBaseUrl();
  }

  async getCategories({ headers = {}, queryParams = {} } = {}) {
    return this.request.get(`${this.baseUrl}${ENDPOINTS.GIFT.CATEGORY_LIST}`, {
      headers,
      params: queryParams,
    });
  }

  async findCategoryIdByName(name) {
    const trimmed = String(name).trim();
    let page = 1;
    while (page <= 20) {
      const res = await this.getCategories({ queryParams: { page, items_per_page: 100 } });
      if (res.status() !== HTTP_STATUS_CODE.OK) return null;
      const body = await res.json().catch(() => ({}));
      const items = body.data || body.items || (Array.isArray(body) ? body : []);
      const match = items.find((c) => c.name === trimmed);
      if (match?.id !== undefined) return match.id;
      if (!body.has_more || items.length === 0) break;
      page++;
    }
    return null;
  }

  async createCategory({ payload, headers = {} } = {}) {
    return this.request.post(`${this.baseUrl}${ENDPOINTS.GIFT.CATEGORY_CREATE}`, { data: payload, headers });
  }

  async updateCategory(id, { payload, headers = {} } = {}) {
    return this.request.patch(`${this.baseUrl}${ENDPOINTS.GIFT.CATEGORY_UPDATE(id)}`, { data: payload, headers });
  }

  async updateSortOrder(id, { payload, headers = {} } = {}) {
    return this.request.put(`${this.baseUrl}${ENDPOINTS.GIFT.CATEGORY_SORT_ORDER(id)}`, { data: payload, headers });
  }

  async deleteCategory(id, { headers = {} } = {}) {
    return this.request.delete(`${this.baseUrl}${ENDPOINTS.GIFT.CATEGORY_DELETE(id)}`, { headers });
  }

  async deleteCollection({ headers = {} } = {}) {
    return this.request.delete(`${this.baseUrl}${ENDPOINTS.GIFT.CATEGORY_LIST}`, { headers });
  }
}

export { AF400API as AF400CategoryAPI };
