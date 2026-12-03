const fs = require("fs");
const axios = require("axios");

const code = fs.readFileSync("bubble-sort.js", "utf8");
// console.log("code: ", code);

const endpoint =
  "http://localhost:9000/2015-03-31/functions/function/invocations";
// const endpoint =
//   "https://3njijpsdxbo4erln4grezoehi40qpmyu.lambda-url.us-east-1.on.aws/";
axios
  .post(endpoint, { code })
  .then((res) => {
    // res.dataは既にJavaScriptオブジェクトなので、JSON.parseは不要
    console.log("res: ", res);

    console.log("Vis Commands: ", res.data.body.result);

    // // JSONファイルに保存
    // fs.writeFileSync("result-levenshtein.json", res.data.body.result);
    // console.log("result.json に保存しました");

    // console.log(response.result[0]);
  })
  .catch((err) => {
    console.log("err: ", err);
    // console.log("Error: ", res.data.body.error || err.message);
  });
