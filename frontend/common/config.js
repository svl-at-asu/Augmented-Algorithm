import { CODE_CPP, CODE_JAVA, CODE_JS, CODE_PYTHON } from "@/files";

const languages = [
  {
    name: "JavaScript",
    ext: "js",
    mode: "javascript",
    skeleton: CODE_JS,
  },
  {
    name: "C++",
    ext: "cpp",
    mode: "c_cpp",
    skeleton: CODE_CPP,
  },
  {
    name: "Java",
    ext: "java",
    mode: "java",
    skeleton: CODE_JAVA,
  },
  {
    name: "Python",
    ext: "py",
    mode: "python",
    skeleton: CODE_PYTHON,
  },
];

const exts = languages.map((language) => language.ext);

export { languages, exts };
