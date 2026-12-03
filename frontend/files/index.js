// import { createProjectFile, createUserFile } from 'common/util';

// const getName = filePath => filePath.split('/').pop();
// const getContent = filePath => require('!raw-loader!./' + filePath).default;
// const readProjectFile = filePath => createProjectFile(getName(filePath), getContent(filePath));
// const readUserFile = filePath => createUserFile(getName(filePath), getContent(filePath));

// import { createUserFile } from "@/common/utils";

// const readUserFile = (filePath) => {
//   // TODO: 実際のファイル読み込みは後で実装
//   // 現在はダミーデータを返す
//   // const dummyContent = `// Placeholder for ${filePath}`;
//   const dummyContent = "";
//   return createUserFile(filePath.split("/").pop() || "code", dummyContent);
// };

const readUserFile = (filePath) => {
  console.log(filePath);
  return {
    name: "code.js",
    content: "",
  };
};

export const CODE_CPP = readUserFile("skeletons/code.cpp");
export const CODE_JAVA = readUserFile("skeletons/code.java");
export const CODE_JS = readUserFile("skeletons/code.js");
export const CODE_PYTHON = readUserFile("skeletons/code.py");
// export const ROOT_README_MD = readProjectFile('algorithm-visualizer/README.md');
// export const SCRATCH_PAPER_README_MD = readProjectFile('scratch-paper/README.md');
