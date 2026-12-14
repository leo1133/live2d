import { ENDPOINTS, getApiBaseUrl } from "../../config/endpoint.js";

export class AE100API {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   */
  constructor(request) {
    this.request = request;
    this.userEndpoint = getApiBaseUrl() + ENDPOINTS.USER.GET_LIST;
  }

  /**
   * Gọi API Get List User linh hoạt theo Method, Params và Headers
   */
  async getUsers({ method = "GET", queryParams = {}, headers = {} }) {
    const options = {
      headers,
      params: queryParams,
    };

    const httpMethod = method.toUpperCase();

    switch (httpMethod) {
      case "GET":
        return await this.request.get(this.userEndpoint, options);
      case "POST":
        return await this.request.post(this.userEndpoint, options);
      case "PUT":
        return await this.request.put(this.userEndpoint, options);
      case "DELETE":
        return await this.request.delete(this.userEndpoint, options);
      default:
        return await this.request.fetch(this.userEndpoint, {
          ...options,
          method: httpMethod,
        });
    }
  }
}

export { AE100API as AE100UserAPI, AE100API as UserAPI };
