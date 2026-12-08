const axios = require("axios");
const { CookieJar } = require("tough-cookie");
const { wrapper } = require("axios-cookiejar-support");

//this will make all the request
//once login happens
class HttpClient {
  #jar;
  #client;

  constructor(baseurl) {
    this.baseurl = baseurl;

    this.#jar = new CookieJar();

    this.#client = wrapper(
      axios.create({
        jar: this.#jar,
      }),
    );
  }

  #buildUrl(path) {
    if (path.startsWith("http")) {
      return path;
    }

    return `${this.baseurl}/admin${path.startsWith("/") ? path : `/${path}`}`;
  }

  get(path, config = {}) {
    return this.#client.get(this.#buildUrl(path), config);
  }

  post(path, data, config = {}) {
    return this.#client.post(this.#buildUrl(path), data, config);
  }

  put(path, data, config = {}) {
    return this.#client.put(this.#buildUrl(path), data, config);
  }

  delete(path, config = {}) {
    return this.#client.delete(this.#buildUrl(path), config);
  }
}

module.exports = HttpClient;
