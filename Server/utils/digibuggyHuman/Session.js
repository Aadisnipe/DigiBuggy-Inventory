const AppError = require("../AppError");
const HttpClient = require("./HttpClient");
//this will login in to the website

class Session {
  constructor(email, password, baseurl) {
    this.email = email;
    this.password = password;
    this.httpClient = new HttpClient(baseurl);
  }

  async connect() {
    const resp = await this.httpClient.get("/login");
    const token = Session.#getToken(resp.data);
    const resp2 = await this.httpClient.post(
      "/login",
      new URLSearchParams({
        _token: token,
        email: this.email,
        password: this.password,
      }),
    );
    if (!resp2.request.res.responseUrl.includes("login")) {
      console.log("Login Successful to DigiBuggy!!!!!!!!!! 😻");
      return this.httpClient;
    } else if (
      resp2.data.includes(
        "Login failed. Please check your credentials and try again.",
      )
    ) {
      throw new AppError("Wrong Credentials Can't Loggin to DigiBuggy 😖", 500);
    } else {
      throw new AppError("Login failed to DigiBuggy 😣", 502);
    }
  }
  //Helper Function to get _token
  static #getToken(html) {
    const match = html.match(/name="_token"\s+value="([^"]+)"/);
    if (!match) {
      throw new AppError("CSRF token not found", 502);
    }
    return match[1];
  }
  async post() {}
  async get() {}
}

module.exports = Session;
