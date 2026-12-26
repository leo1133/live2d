import { ENDPOINTS, getApiBaseUrl } from "../../config/endpoint.js";
import { METHODS } from "../../utils/constants.js";

export class AQ100API {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    this.request = request;
    this.gachaEndpoint = getApiBaseUrl() + ENDPOINTS.GACHA.GET_LIST;
  }

  /**
   * Gọi API Get List Gacha linh hoạt theo Method, Params và Headers
   */
  async getGachas({ method = METHODS.GET, queryParams = {}, headers = {} }) {
    const options = {
      headers,
      params: queryParams,
    };

    const httpMethod = method.toUpperCase();

    switch (httpMethod) {
      case METHODS.GET:
        return await this.request.get(this.gachaEndpoint, options);
      case METHODS.POST:
        return await this.request.post(this.gachaEndpoint, options);
      case METHODS.PUT:
        return await this.request.put(this.gachaEndpoint, options);
      case METHODS.DELETE:
        return await this.request.delete(this.gachaEndpoint, options);
      default:
        return await this.request.fetch(this.gachaEndpoint, {
          ...options,
          method: httpMethod,
        });
    }
  }
}

export { AQ100API as AQ100GachaAPI, AQ100API as GachaAPI };
