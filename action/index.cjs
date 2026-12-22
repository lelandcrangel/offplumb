"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/picocolors/picocolors.js
var require_picocolors = __commonJS({
  "node_modules/picocolors/picocolors.js"(exports3, module2) {
    var p = process || {};
    var argv = p.argv || [];
    var env = p.env || {};
    var isColorSupported = !(!!env.NO_COLOR || argv.includes("--no-color")) && (!!env.FORCE_COLOR || argv.includes("--color") || p.platform === "win32" || (p.stdout || {}).isTTY && env.TERM !== "dumb" || !!env.CI);
    var formatter = (open, close, replace = open) => (input2) => {
      let string = "" + input2, index = string.indexOf(close, open.length);
      return ~index ? open + replaceClose(string, close, replace, index) + close : open + string + close;
    };
    var replaceClose = (string, close, replace, index) => {
      let result = "", cursor = 0;
      do {
        result += string.substring(cursor, index) + replace;
        cursor = index + close.length;
        index = string.indexOf(close, cursor);
      } while (~index);
      return result + string.substring(cursor);
    };
    var createColors = (enabled = isColorSupported) => {
      let f = enabled ? formatter : () => String;
      return {
        isColorSupported: enabled,
        reset: f("\x1B[0m", "\x1B[0m"),
        bold: f("\x1B[1m", "\x1B[22m", "\x1B[22m\x1B[1m"),
        dim: f("\x1B[2m", "\x1B[22m", "\x1B[22m\x1B[2m"),
        italic: f("\x1B[3m", "\x1B[23m"),
        underline: f("\x1B[4m", "\x1B[24m"),
        inverse: f("\x1B[7m", "\x1B[27m"),
        hidden: f("\x1B[8m", "\x1B[28m"),
        strikethrough: f("\x1B[9m", "\x1B[29m"),
        black: f("\x1B[30m", "\x1B[39m"),
        red: f("\x1B[31m", "\x1B[39m"),
        green: f("\x1B[32m", "\x1B[39m"),
        yellow: f("\x1B[33m", "\x1B[39m"),
        blue: f("\x1B[34m", "\x1B[39m"),
        magenta: f("\x1B[35m", "\x1B[39m"),
        cyan: f("\x1B[36m", "\x1B[39m"),
        white: f("\x1B[37m", "\x1B[39m"),
        gray: f("\x1B[90m", "\x1B[39m"),
        bgBlack: f("\x1B[40m", "\x1B[49m"),
        bgRed: f("\x1B[41m", "\x1B[49m"),
        bgGreen: f("\x1B[42m", "\x1B[49m"),
        bgYellow: f("\x1B[43m", "\x1B[49m"),
        bgBlue: f("\x1B[44m", "\x1B[49m"),
        bgMagenta: f("\x1B[45m", "\x1B[49m"),
        bgCyan: f("\x1B[46m", "\x1B[49m"),
        bgWhite: f("\x1B[47m", "\x1B[49m"),
        blackBright: f("\x1B[90m", "\x1B[39m"),
        redBright: f("\x1B[91m", "\x1B[39m"),
        greenBright: f("\x1B[92m", "\x1B[39m"),
        yellowBright: f("\x1B[93m", "\x1B[39m"),
        blueBright: f("\x1B[94m", "\x1B[39m"),
        magentaBright: f("\x1B[95m", "\x1B[39m"),
        cyanBright: f("\x1B[96m", "\x1B[39m"),
        whiteBright: f("\x1B[97m", "\x1B[39m"),
        bgBlackBright: f("\x1B[100m", "\x1B[49m"),
        bgRedBright: f("\x1B[101m", "\x1B[49m"),
        bgGreenBright: f("\x1B[102m", "\x1B[49m"),
        bgYellowBright: f("\x1B[103m", "\x1B[49m"),
        bgBlueBright: f("\x1B[104m", "\x1B[49m"),
        bgMagentaBright: f("\x1B[105m", "\x1B[49m"),
        bgCyanBright: f("\x1B[106m", "\x1B[49m"),
        bgWhiteBright: f("\x1B[107m", "\x1B[49m")
      };
    };
    module2.exports = createColors();
    module2.exports.createColors = createColors;
  }
});

// node_modules/postcss/lib/tokenize.js
var require_tokenize = __commonJS({
  "node_modules/postcss/lib/tokenize.js"(exports3, module2) {
    "use strict";
    var SINGLE_QUOTE = "'".charCodeAt(0);
    var DOUBLE_QUOTE = '"'.charCodeAt(0);
    var BACKSLASH = "\\".charCodeAt(0);
    var SLASH = "/".charCodeAt(0);
    var NEWLINE = "\n".charCodeAt(0);
    var SPACE2 = " ".charCodeAt(0);
    var FEED = "\f".charCodeAt(0);
    var TAB = "	".charCodeAt(0);
    var CR = "\r".charCodeAt(0);
    var OPEN_SQUARE = "[".charCodeAt(0);
    var CLOSE_SQUARE = "]".charCodeAt(0);
    var OPEN_PARENTHESES = "(".charCodeAt(0);
    var CLOSE_PARENTHESES = ")".charCodeAt(0);
    var OPEN_CURLY = "{".charCodeAt(0);
    var CLOSE_CURLY = "}".charCodeAt(0);
    var SEMICOLON = ";".charCodeAt(0);
    var ASTERISK = "*".charCodeAt(0);
    var COLON = ":".charCodeAt(0);
    var AT = "@".charCodeAt(0);
    var RE_AT_END = /[\t\n\f\r "#'()/;[\\\]{}]/g;
    var RE_WORD_END = /[\t\n\f\r !"#'():;@[\\\]{}]|\/(?=\*)/g;
    var RE_BAD_BRACKET = /.[\r\n"'(/\\]/;
    var RE_HEX_ESCAPE = /[\da-f]/i;
    var RE_URL_NAME = /(^|[\t\n\f\r "'(),/:;[\]{}])url$/i;
    var RE_QUOTED = /[\t\n\f\r ]*["']/y;
    module2.exports = function tokenizer(input2, options = {}) {
      let css = input2.css.valueOf();
      let ignore = options.ignoreErrors;
      let code, content, escape2, next, quote;
      let currentToken, escaped, escapePos;
      let length = css.length;
      let pos = 0;
      let returned2 = [];
      let lastBadParen = -1;
      function position() {
        return pos;
      }
      function unclosed(what) {
        throw input2.error("Unclosed " + what, pos);
      }
      function endOfFile() {
        return returned2.length === 0 && pos >= length;
      }
      function nextToken(opts) {
        if (returned2.length) return returned2.pop();
        if (pos >= length) return;
        let ignoreUnclosed = opts ? opts.ignoreUnclosed : false;
        code = css.charCodeAt(pos);
        switch (code) {
          case NEWLINE:
          case SPACE2:
          case TAB:
          case CR:
          case FEED: {
            next = pos;
            do {
              next += 1;
              code = css.charCodeAt(next);
            } while (code === SPACE2 || code === NEWLINE || code === TAB || code === CR || code === FEED);
            currentToken = ["space", css.slice(pos, next)];
            pos = next - 1;
            break;
          }
          case OPEN_SQUARE:
          case CLOSE_SQUARE:
          case OPEN_CURLY:
          case CLOSE_CURLY:
          case COLON:
          case SEMICOLON:
          case CLOSE_PARENTHESES: {
            let controlChar = String.fromCharCode(code);
            currentToken = [controlChar, controlChar, pos];
            break;
          }
          case OPEN_PARENTHESES: {
            RE_QUOTED.lastIndex = pos + 1;
            if (RE_URL_NAME.test(css.substring(pos - 4, pos)) && !RE_QUOTED.test(css)) {
              next = pos;
              do {
                escaped = false;
                next = css.indexOf(")", next + 1);
                if (next === -1) {
                  if (ignore || ignoreUnclosed) {
                    next = pos;
                    break;
                  } else {
                    unclosed("bracket");
                  }
                }
                escapePos = next;
                while (css.charCodeAt(escapePos - 1) === BACKSLASH) {
                  escapePos -= 1;
                  escaped = !escaped;
                }
              } while (escaped);
              currentToken = ["brackets", css.slice(pos, next + 1), pos, next];
              pos = next;
            } else if (pos <= lastBadParen) {
              currentToken = ["(", "(", pos];
            } else {
              next = css.indexOf(")", pos + 1);
              content = css.slice(pos, next + 1);
              if (next === -1 || RE_BAD_BRACKET.test(content)) {
                lastBadParen = next === -1 ? length : next;
                currentToken = ["(", "(", pos];
              } else {
                currentToken = ["brackets", content, pos, next];
                pos = next;
              }
            }
            break;
          }
          case SINGLE_QUOTE:
          case DOUBLE_QUOTE: {
            quote = code === SINGLE_QUOTE ? "'" : '"';
            next = pos;
            do {
              escaped = false;
              next = css.indexOf(quote, next + 1);
              if (next === -1) {
                if (ignore || ignoreUnclosed) {
                  next = pos + 1;
                  break;
                } else {
                  unclosed("string");
                }
              }
              escapePos = next;
              while (css.charCodeAt(escapePos - 1) === BACKSLASH) {
                escapePos -= 1;
                escaped = !escaped;
              }
            } while (escaped);
            currentToken = ["string", css.slice(pos, next + 1), pos, next];
            pos = next;
            break;
          }
          case AT: {
            RE_AT_END.lastIndex = pos + 1;
            RE_AT_END.test(css);
            if (RE_AT_END.lastIndex === 0) {
              next = css.length - 1;
            } else {
              next = RE_AT_END.lastIndex - 2;
            }
            currentToken = ["at-word", css.slice(pos, next + 1), pos, next];
            pos = next;
            break;
          }
          case BACKSLASH: {
            next = pos;
            escape2 = true;
            while (css.charCodeAt(next + 1) === BACKSLASH) {
              next += 1;
              escape2 = !escape2;
            }
            code = css.charCodeAt(next + 1);
            if (escape2 && code !== SLASH && code !== SPACE2 && code !== NEWLINE && code !== TAB && code !== CR && code !== FEED) {
              next += 1;
              if (RE_HEX_ESCAPE.test(css.charAt(next))) {
                while (RE_HEX_ESCAPE.test(css.charAt(next + 1))) {
                  next += 1;
                }
                if (css.charCodeAt(next + 1) === SPACE2) {
                  next += 1;
                }
              }
            }
            currentToken = ["word", css.slice(pos, next + 1), pos, next];
            pos = next;
            break;
          }
          default: {
            if (code === SLASH && css.charCodeAt(pos + 1) === ASTERISK) {
              next = css.indexOf("*/", pos + 2) + 1;
              if (next === 0) {
                if (ignore || ignoreUnclosed) {
                  next = css.length;
                } else {
                  unclosed("comment");
                }
              }
              currentToken = ["comment", css.slice(pos, next + 1), pos, next];
              pos = next;
            } else {
              RE_WORD_END.lastIndex = pos + 1;
              RE_WORD_END.test(css);
              if (RE_WORD_END.lastIndex === 0) {
                next = css.length - 1;
              } else {
                next = RE_WORD_END.lastIndex - 2;
              }
              currentToken = ["word", css.slice(pos, next + 1), pos, next];
              pos = next;
            }
            break;
          }
        }
        pos++;
        return currentToken;
      }
      function back(token) {
        returned2.push(token);
      }
      return {
        back,
        endOfFile,
        nextToken,
        position
      };
    };
  }
});

// node_modules/postcss/lib/terminal-highlight.js
var require_terminal_highlight = __commonJS({
  "node_modules/postcss/lib/terminal-highlight.js"(exports3, module2) {
    "use strict";
    var pico = require_picocolors();
    var tokenizer = require_tokenize();
    var Input2;
    function registerInput(dependant) {
      Input2 = dependant;
    }
    var HIGHLIGHT_THEME = {
      ";": pico.yellow,
      ":": pico.yellow,
      "(": pico.cyan,
      ")": pico.cyan,
      "[": pico.yellow,
      "]": pico.yellow,
      "{": pico.yellow,
      "}": pico.yellow,
      "at-word": pico.cyan,
      "brackets": pico.cyan,
      "call": pico.cyan,
      "class": pico.yellow,
      "comment": pico.gray,
      "hash": pico.magenta,
      "string": pico.green
    };
    function getTokenType([type, value], processor) {
      if (type === "word") {
        if (value[0] === ".") {
          return "class";
        }
        if (value[0] === "#") {
          return "hash";
        }
      }
      if (!processor.endOfFile()) {
        let next = processor.nextToken();
        processor.back(next);
        if (next[0] === "brackets" || next[0] === "(") return "call";
      }
      return type;
    }
    function terminalHighlight(css) {
      let processor = tokenizer(new Input2(css), { ignoreErrors: true });
      let result = "";
      while (!processor.endOfFile()) {
        let token = processor.nextToken();
        let color = HIGHLIGHT_THEME[getTokenType(token, processor)];
        if (color) {
          result += token[1].split(/\r?\n/).map((i) => color(i)).join("\n");
        } else {
          result += token[1];
        }
      }
      return result;
    }
    terminalHighlight.registerInput = registerInput;
    module2.exports = terminalHighlight;
  }
});

// node_modules/postcss/lib/css-syntax-error.js
var require_css_syntax_error = __commonJS({
  "node_modules/postcss/lib/css-syntax-error.js"(exports3, module2) {
    "use strict";
    var pico = require_picocolors();
    var terminalHighlight = require_terminal_highlight();
    var CssSyntaxError2 = class _CssSyntaxError extends Error {
      constructor(message, line, column, source, file, plugin2) {
        super(message);
        this.name = "CssSyntaxError";
        this.reason = message;
        if (file) {
          this.file = file;
        }
        if (source) {
          this.source = source;
        }
        if (plugin2) {
          this.plugin = plugin2;
        }
        if (typeof line !== "undefined" && typeof column !== "undefined") {
          if (typeof line === "number") {
            this.line = line;
            this.column = column;
          } else {
            this.line = line.line;
            this.column = line.column;
            this.endLine = column.line;
            this.endColumn = column.column;
          }
        }
        this.setMessage();
        if (Error.captureStackTrace) {
          Error.captureStackTrace(this, _CssSyntaxError);
        }
      }
      setMessage() {
        this.message = this.plugin ? this.plugin + ": " : "";
        this.message += this.file ? this.file : "<css input>";
        if (typeof this.line !== "undefined") {
          this.message += ":" + this.line + ":" + this.column;
        }
        this.message += ": " + this.reason;
      }
      showSourceCode(color) {
        if (!this.source) return "";
        let css = this.source;
        if (color == null) color = pico.isColorSupported;
        let aside = (text2) => text2;
        let mark = (text2) => text2;
        let highlight = (text2) => text2;
        if (color) {
          let { bold, gray, red } = pico.createColors(true);
          mark = (text2) => bold(red(text2));
          aside = (text2) => gray(text2);
          if (terminalHighlight) {
            highlight = (text2) => terminalHighlight(text2);
          }
        }
        let lines = css.split(/\r?\n/);
        let start = Math.max(this.line - 3, 0);
        let end = Math.min(this.line + 2, lines.length);
        let maxWidth = String(end).length;
        return lines.slice(start, end).map((line, index) => {
          let number = start + 1 + index;
          let gutter = " " + (" " + number).slice(-maxWidth) + " | ";
          if (number === this.line) {
            if (line.length > 160) {
              let padding = 20;
              let endColumn = typeof this.endColumn === "number" ? this.endColumn : this.column;
              let subLineStart = Math.max(0, this.column - padding);
              let subLineEnd = Math.max(this.column + padding, endColumn + padding);
              let subLine = line.slice(subLineStart, subLineEnd);
              let spacing2 = aside(gutter.replace(/\d/g, " ")) + line.slice(subLineStart, this.column - 1).replace(/[^\t]/g, " ");
              return mark(">") + aside(gutter) + highlight(subLine) + "\n " + spacing2 + mark("^");
            }
            let spacing = aside(gutter.replace(/\d/g, " ")) + line.slice(0, this.column - 1).replace(/[^\t]/g, " ");
            return mark(">") + aside(gutter) + highlight(line) + "\n " + spacing + mark("^");
          }
          return " " + aside(gutter) + highlight(line);
        }).join("\n");
      }
      toString() {
        let code = this.showSourceCode();
        if (code) {
          code = "\n\n" + code + "\n";
        }
        return this.name + ": " + this.message + code;
      }
    };
    module2.exports = CssSyntaxError2;
    CssSyntaxError2.default = CssSyntaxError2;
  }
});

// node_modules/postcss/lib/stringifier.js
var require_stringifier = __commonJS({
  "node_modules/postcss/lib/stringifier.js"(exports3, module2) {
    "use strict";
    var AT_NAME_END = /[\t\n\f\r "#'()/;[\\\]{}]/;
    var DEFAULT_RAW = {
      after: "\n",
      beforeClose: "\n",
      beforeComment: "\n",
      beforeDecl: "\n",
      beforeOpen: " ",
      beforeRule: "\n",
      colon: ": ",
      commentLeft: " ",
      commentRight: " ",
      emptyBody: "",
      indent: "    ",
      semicolon: false
    };
    function capitalize(str) {
      return str[0].toUpperCase() + str.slice(1);
    }
    function atruleStart(str, node) {
      let name = "@" + node.name;
      let params = node.params ? str.rawValue(node, "params") : "";
      let afterName = node.raws.afterName;
      if (typeof afterName === "undefined") {
        afterName = params ? " " : "";
      } else if (afterName === "" && params && !AT_NAME_END.test(params[0])) {
        afterName = " ";
      }
      return name + afterName + params;
    }
    function isCustomProperty(node) {
      if (!node.prop.startsWith("--")) return false;
      let before = node.raws.before;
      return typeof before === "undefined" || !/[^\s;]$/.test(before);
    }
    function pushBody(str, stack, node) {
      let nodes = node.nodes;
      let last = nodes.length - 1;
      while (last > 0) {
        if (nodes[last].type !== "comment") break;
        last -= 1;
      }
      let semicolon = str.raw(node, "semicolon");
      let isDocument = node.type === "document";
      for (let i = nodes.length - 1; i >= 0; i--) {
        let child = nodes[i];
        let childSemicolon = last !== i || semicolon;
        if (!childSemicolon && i < nodes.length - 1 && (child.type === "atrule" && !child.nodes || child.type === "decl" && isCustomProperty(child))) {
          childSemicolon = true;
        }
        stack.push({
          document: isDocument,
          node: child,
          semicolon: childSemicolon
        });
      }
    }
    function pushBlock(str, stack, node, start) {
      let between = str.raw(node, "between", "beforeOpen");
      str.builder(start + between + "{", node, "start");
      let hasNodes = node.nodes && node.nodes.length;
      let close = () => {
        let after = hasNodes ? str.raw(node, "after") : str.raw(node, "after", "emptyBody");
        if (after) str.builder(after);
        str.builder("}", node, "end");
        if (node.type === "rule" && node.raws.ownSemicolon) {
          str.builder(node.raws.ownSemicolon, node, "end");
        }
      };
      if (hasNodes) {
        stack.push(close);
        pushBody(str, stack, node);
      } else {
        close();
      }
    }
    var Stringifier = class _Stringifier {
      constructor(builder) {
        this.builder = builder;
      }
      atrule(node, semicolon) {
        let start = atruleStart(this, node);
        if (node.nodes) {
          this.block(node, start);
        } else {
          let end = (node.raws.between || "") + (semicolon ? ";" : "");
          this.builder(start + end, node);
        }
      }
      beforeAfter(node, detect2) {
        let value;
        if (node.type === "decl") {
          value = this.raw(node, null, "beforeDecl");
        } else if (node.type === "comment") {
          value = this.raw(node, null, "beforeComment");
        } else if (detect2 === "before") {
          value = this.raw(node, null, "beforeRule");
        } else {
          value = this.raw(node, null, "beforeClose");
        }
        let buf = node.parent;
        let depth = 0;
        while (buf && buf.type !== "root") {
          depth += 1;
          buf = buf.parent;
        }
        if (value.includes("\n")) {
          let indent = this.raw(node, null, "indent");
          if (indent.length) {
            for (let step = 0; step < depth; step++) value += indent;
          }
        }
        return value;
      }
      block(node, start) {
        let between = this.raw(node, "between", "beforeOpen");
        this.builder(start + between + "{", node, "start");
        let after;
        if (node.nodes && node.nodes.length) {
          this.body(node);
          after = this.raw(node, "after");
        } else {
          after = this.raw(node, "after", "emptyBody");
        }
        if (after) this.builder(after);
        this.builder("}", node, "end");
      }
      body(node) {
        let proto = _Stringifier.prototype;
        let expandable = ["atrule", "block", "body", "rule", "stringify"].every(
          (method) => this[method] === proto[method]
        );
        let stack = [];
        pushBody(this, stack, node);
        while (stack.length > 0) {
          let entry = stack.pop();
          if (typeof entry === "function") {
            entry();
            continue;
          }
          let child = entry.node;
          let before = this.raw(child, "before");
          if (before) {
            this.builder(before);
          }
          if (expandable && child.type === "rule") {
            pushBlock(this, stack, child, this.rawValue(child, "selector"));
          } else if (expandable && child.type === "atrule" && child.nodes) {
            pushBlock(this, stack, child, atruleStart(this, child));
          } else {
            this.stringify(child, entry.semicolon);
          }
        }
      }
      comment(node) {
        let left = this.raw(node, "left", "commentLeft");
        let right = this.raw(node, "right", "commentRight");
        this.builder("/*" + left + node.text + right + "*/", node);
      }
      decl(node, semicolon) {
        let raws = node.raws;
        let between = this.raw(node, "between", "colon");
        let string = node.prop + between + this.rawValue(node, "value");
        if (node.important) {
          string += raws.important || " !important";
        }
        if (semicolon) string += ";";
        this.builder(string, node);
      }
      document(node) {
        this.body(node);
      }
      raw(node, own, detect2) {
        let value;
        if (!detect2) detect2 = own;
        if (own) {
          value = node.raws[own];
          if (typeof value !== "undefined") return value;
        }
        let parent = node.parent;
        if (detect2 === "before") {
          if (!parent || parent.type === "root" && parent.first === node) {
            return "";
          }
          if (parent && parent.type === "document") {
            return "";
          }
        }
        if (!parent) return DEFAULT_RAW[detect2];
        let root2 = node.root();
        let cache = root2.rawCache || (root2.rawCache = {});
        if (typeof cache[detect2] !== "undefined") {
          return cache[detect2];
        }
        if (detect2 === "before" || detect2 === "after") {
          return this.beforeAfter(node, detect2);
        } else {
          let method = "raw" + capitalize(detect2);
          if (this[method]) {
            value = this[method](root2, node);
          } else {
            root2.walk((i) => {
              value = i.raws[own];
              if (typeof value !== "undefined") return false;
            });
          }
        }
        if (typeof value === "undefined") value = DEFAULT_RAW[detect2];
        cache[detect2] = value;
        return value;
      }
      rawBeforeClose(root2) {
        let value;
        root2.walk((i) => {
          if (i.nodes && i.nodes.length > 0) {
            if (typeof i.raws.after !== "undefined") {
              value = i.raws.after;
              if (value.includes("\n")) {
                value = value.replace(/[^\n]+$/, "");
              }
              return false;
            }
          }
        });
        if (value) value = value.replace(/\S/g, "");
        return value;
      }
      rawBeforeComment(root2, node) {
        let value;
        root2.walkComments((i) => {
          if (typeof i.raws.before !== "undefined") {
            value = i.raws.before;
            if (value.includes("\n")) {
              value = value.replace(/[^\n]+$/, "");
            }
            return false;
          }
        });
        if (typeof value === "undefined") {
          value = this.raw(node, null, "beforeDecl");
        } else if (value) {
          value = value.replace(/\S/g, "");
        }
        return value;
      }
      rawBeforeDecl(root2, node) {
        let value;
        root2.walkDecls((i) => {
          if (typeof i.raws.before !== "undefined") {
            value = i.raws.before;
            if (value.includes("\n")) {
              value = value.replace(/[^\n]+$/, "");
            }
            return false;
          }
        });
        if (typeof value === "undefined") {
          value = this.raw(node, null, "beforeRule");
        } else if (value) {
          value = value.replace(/\S/g, "");
        }
        return value;
      }
      rawBeforeOpen(root2) {
        let value;
        root2.walk((i) => {
          if (i.type !== "decl") {
            value = i.raws.between;
            if (typeof value !== "undefined") return false;
          }
        });
        return value;
      }
      rawBeforeRule(root2) {
        let value;
        root2.walk((i) => {
          if (i.nodes && (i.parent !== root2 || root2.first !== i)) {
            if (typeof i.raws.before !== "undefined") {
              value = i.raws.before;
              if (value.includes("\n")) {
                value = value.replace(/[^\n]+$/, "");
              }
              return false;
            }
          }
        });
        if (value) value = value.replace(/\S/g, "");
        return value;
      }
      rawColon(root2) {
        let value;
        root2.walkDecls((i) => {
          if (typeof i.raws.between !== "undefined") {
            value = i.raws.between.replace(/[^\s:]/g, "");
            return false;
          }
        });
        return value;
      }
      rawEmptyBody(root2) {
        let value;
        root2.walk((i) => {
          if (i.nodes && i.nodes.length === 0) {
            value = i.raws.after;
            if (typeof value !== "undefined") return false;
          }
        });
        return value;
      }
      rawIndent(root2) {
        if (root2.raws.indent) return root2.raws.indent;
        let value;
        root2.walk((i) => {
          let p = i.parent;
          if (p && p !== root2 && p.parent && p.parent === root2) {
            if (typeof i.raws.before !== "undefined") {
              let parts = i.raws.before.split("\n");
              value = parts[parts.length - 1];
              value = value.replace(/\S/g, "");
              return false;
            }
          }
        });
        return value;
      }
      rawSemicolon(root2) {
        let value;
        root2.walk((i) => {
          if (i.nodes && i.nodes.length && i.last.type === "decl") {
            value = i.raws.semicolon;
            if (typeof value !== "undefined") return false;
          }
        });
        return value;
      }
      rawValue(node, prop) {
        let value = node[prop];
        let raw = node.raws[prop];
        if (raw && raw.value === value) {
          return raw.raw;
        }
        return value;
      }
      root(node) {
        let inDocument = node.parent && node.parent.type === "document";
        if (!inDocument && node.source && node.source.input.hasBOM) {
          this.builder("\uFEFF", node, "start");
        }
        this.body(node);
        if (node.raws.after) {
          this.builder(node.raws.after);
        }
      }
      rule(node) {
        this.block(node, this.rawValue(node, "selector"));
        if (node.raws.ownSemicolon) {
          this.builder(node.raws.ownSemicolon, node, "end");
        }
      }
      stringify(node, semicolon) {
        if (!this[node.type]) {
          throw new Error(
            "Unknown AST node type " + node.type + ". Maybe you need to change PostCSS stringifier."
          );
        }
        this[node.type](node, semicolon);
      }
    };
    module2.exports = Stringifier;
    Stringifier.default = Stringifier;
  }
});

// node_modules/postcss/lib/stringify.js
var require_stringify = __commonJS({
  "node_modules/postcss/lib/stringify.js"(exports3, module2) {
    "use strict";
    var Stringifier = require_stringifier();
    var STYLE_TAG = /(<)(\/?style\b)/gi;
    var COMMENT_OPEN = /(<)(!--)/g;
    function escapeHTMLInCSS(str) {
      if (!str.includes("<")) return str;
      return str.replace(STYLE_TAG, "\\3c $2").replace(COMMENT_OPEN, "\\3c $2");
    }
    function cutEscaped(chunks, css, escaped) {
      let parts = [];
      let at2 = 0;
      let into = 0;
      for (let i = 0; i < chunks.length; i += 3) {
        let from = into;
        let end = at2 + chunks[i].length;
        while (at2 < end) {
          if (css[at2] === escaped[into]) {
            at2 += 1;
            into += 1;
          } else {
            at2 += 1;
            into += 4;
          }
        }
        parts.push(escaped.slice(from, into));
      }
      return parts;
    }
    var SafeStringifier = class extends Stringifier {
      escapeHTML(print) {
        let builder = this.builder;
        let chunks, css;
        this.builder = (str, child, type) => {
          if (chunks) {
            css += str;
            chunks.push(str, child, type);
          } else if (str.includes("<")) {
            css = str;
            chunks = [str, child, type];
          } else {
            builder(str, child, type);
          }
        };
        print();
        this.builder = builder;
        if (!chunks) return;
        let escaped = escapeHTMLInCSS(css);
        if (escaped === css) {
          for (let i = 0; i < chunks.length; i += 3) {
            builder(chunks[i], chunks[i + 1], chunks[i + 2]);
          }
        } else {
          let parts = cutEscaped(chunks, css, escaped);
          for (let i = 0; i < chunks.length; i += 3) {
            builder(parts[i / 3], chunks[i + 1], chunks[i + 2]);
          }
        }
      }
      root(node) {
        if (node.parent && node.parent.type === "document") {
          this.escapeHTML(() => this.body(node));
          if (node.raws.after) this.builder(node.raws.after);
        } else {
          this.escapeHTML(() => super.root(node));
        }
      }
    };
    function stringify2(node, builder) {
      let str = new SafeStringifier(builder);
      if (node.type === "root" || node.type === "document") {
        str.stringify(node);
      } else {
        str.escapeHTML(() => str.stringify(node));
      }
    }
    module2.exports = stringify2;
    stringify2.default = stringify2;
  }
});

// node_modules/postcss/lib/symbols.js
var require_symbols = __commonJS({
  "node_modules/postcss/lib/symbols.js"(exports3, module2) {
    "use strict";
    module2.exports.isClean = /* @__PURE__ */ Symbol("isClean");
    module2.exports.my = /* @__PURE__ */ Symbol("my");
  }
});

// node_modules/postcss/lib/node.js
var require_node = __commonJS({
  "node_modules/postcss/lib/node.js"(exports3, module2) {
    "use strict";
    var CssSyntaxError2 = require_css_syntax_error();
    var Stringifier = require_stringifier();
    var stringify2 = require_stringify();
    var { isClean, my } = require_symbols();
    function cloneNode(obj, parent) {
      let cloned = new obj.constructor();
      let stack = [[obj, cloned, parent]];
      while (stack.length > 0) {
        let [source, target, targetParent] = stack.pop();
        for (let i in source) {
          if (!Object.prototype.hasOwnProperty.call(source, i)) {
            continue;
          }
          if (i === "proxyCache") continue;
          let value = source[i];
          let type = typeof value;
          if (i === "parent" && type === "object") {
            if (targetParent) target[i] = targetParent;
          } else if (i === "source") {
            target[i] = value;
          } else if (Array.isArray(value)) {
            let children = [];
            target[i] = children;
            for (let j of value) {
              let childClone = new j.constructor();
              children.push(childClone);
              stack.push([j, childClone, target]);
            }
          } else {
            if (type === "object" && value !== null) {
              let valueClone = new value.constructor();
              stack.push([value, valueClone, void 0]);
              value = valueClone;
            }
            target[i] = value;
          }
        }
      }
      return cloned;
    }
    function sourceOffset(inputCSS, position) {
      if (position && typeof position.offset !== "undefined") {
        return position.offset;
      }
      let column = 1;
      let line = 1;
      let offset = 0;
      for (let i = 0; i < inputCSS.length; i++) {
        if (line === position.line && column === position.column) {
          offset = i;
          break;
        }
        if (inputCSS[i] === "\n") {
          column = 1;
          line += 1;
        } else {
          column += 1;
        }
      }
      return offset;
    }
    var Node2 = class _Node {
      get proxyOf() {
        return this;
      }
      constructor(defaults = {}) {
        this.raws = {};
        this[isClean] = false;
        this[my] = true;
        for (let name of Object.keys(defaults)) {
          if (name === "__proto__") continue;
          if (name === "nodes") {
            this.nodes = [];
            for (let node of defaults[name]) {
              if (typeof node.clone === "function" && node.parent) {
                this.append(node.clone());
              } else {
                this.append(node);
              }
            }
          } else {
            this[name] = defaults[name];
          }
        }
      }
      addToError(error) {
        error.postcssNode = this;
        if (error.stack && this.source && /\n\s{4}at /.test(error.stack)) {
          let s = this.source;
          error.stack = error.stack.replace(
            /\n\s{4}at /,
            `$&${s.input.from}:${s.start.line}:${s.start.column}$&`
          );
        }
        return error;
      }
      after(add) {
        this.parent.insertAfter(this, add);
        return this;
      }
      assign(overrides = {}) {
        for (let name in overrides) {
          this[name] = overrides[name];
        }
        return this;
      }
      before(add) {
        this.parent.insertBefore(this, add);
        return this;
      }
      cleanRaws(keepBetween) {
        delete this.raws.before;
        delete this.raws.after;
        if (!keepBetween) delete this.raws.between;
      }
      clone(overrides = {}) {
        let cloned = cloneNode(this);
        for (let name in overrides) {
          cloned[name] = overrides[name];
        }
        return cloned;
      }
      cloneAfter(overrides = {}) {
        let cloned = this.clone(overrides);
        this.parent.insertAfter(this, cloned);
        return cloned;
      }
      cloneBefore(overrides = {}) {
        let cloned = this.clone(overrides);
        this.parent.insertBefore(this, cloned);
        return cloned;
      }
      error(message, opts = {}) {
        if (this.source) {
          let { end, start } = this.rangeBy(opts);
          return this.source.input.error(
            message,
            { column: start.column, line: start.line },
            { column: end.column, line: end.line },
            opts
          );
        }
        return new CssSyntaxError2(message);
      }
      getProxyProcessor() {
        return {
          get(node, prop) {
            if (prop === "proxyOf") {
              return node;
            } else if (prop === "root") {
              return () => node.root().toProxy();
            } else {
              return node[prop];
            }
          },
          set(node, prop, value) {
            if (node[prop] === value) return true;
            node[prop] = value;
            if (prop === "prop" || prop === "value" || prop === "name" || prop === "params" || prop === "important" || /* c8 ignore next */
            prop === "text") {
              node.markDirty();
            }
            return true;
          }
        };
      }
      /* c8 ignore next 3 */
      markClean() {
        this[isClean] = true;
      }
      markDirty() {
        if (this[isClean]) {
          this[isClean] = false;
          let next = this;
          while (next = next.parent) {
            next[isClean] = false;
          }
        }
      }
      next() {
        if (!this.parent) return void 0;
        let index = this.parent.index(this);
        return this.parent.nodes[index + 1];
      }
      positionBy(opts = {}) {
        let inputString = "document" in this.source.input ? this.source.input.document : this.source.input.css;
        let pos = {
          column: this.source.start.column,
          line: this.source.start.line,
          offset: sourceOffset(inputString, this.source.start)
        };
        if (opts.index) {
          pos = this.positionInside(opts.index);
        } else if (opts.word) {
          let stringRepresentation = inputString.slice(
            sourceOffset(inputString, this.source.start),
            this.rangeBy().end.offset
          );
          let index = stringRepresentation.indexOf(opts.word);
          if (index !== -1) pos = this.positionInside(index);
        }
        return pos;
      }
      positionInside(index) {
        let column = this.source.start.column;
        let line = this.source.start.line;
        let inputString = "document" in this.source.input ? this.source.input.document : this.source.input.css;
        let offset = sourceOffset(inputString, this.source.start);
        let end = offset + index;
        for (let i = offset; i < end; i++) {
          if (inputString[i] === "\n") {
            column = 1;
            line += 1;
          } else {
            column += 1;
          }
        }
        return { column, line, offset: end };
      }
      prev() {
        if (!this.parent) return void 0;
        let index = this.parent.index(this);
        return this.parent.nodes[index - 1];
      }
      rangeBy(opts = {}) {
        let inputString = "document" in this.source.input ? this.source.input.document : this.source.input.css;
        let start = {
          column: this.source.start.column,
          line: this.source.start.line,
          offset: sourceOffset(inputString, this.source.start)
        };
        let end = this.source.end ? {
          column: this.source.end.column + 1,
          line: this.source.end.line,
          offset: typeof this.source.end.offset === "number" ? (
            // `source.end.offset` is exclusive, so we don't need to add 1
            this.source.end.offset
          ) : (
            // Since line/column in this.source.end is inclusive,
            // the `sourceOffset(... , this.source.end)` returns an inclusive offset.
            // So, we add 1 to convert it to exclusive.
            sourceOffset(inputString, this.source.end) + 1
          )
        } : {
          column: start.column + 1,
          line: start.line,
          offset: start.offset + 1
        };
        if (opts.word) {
          let stringRepresentation = inputString.slice(
            sourceOffset(inputString, this.source.start),
            end.offset
          );
          let index = stringRepresentation.indexOf(opts.word);
          if (index !== -1) {
            start = this.positionInside(index);
            end = this.positionInside(index + opts.word.length);
          }
        } else {
          if (opts.start) {
            start = {
              column: opts.start.column,
              line: opts.start.line,
              offset: sourceOffset(inputString, opts.start)
            };
          } else if (typeof opts.index === "number") {
            start = this.positionInside(opts.index);
          }
          if (opts.end) {
            end = {
              column: opts.end.column,
              line: opts.end.line,
              offset: sourceOffset(inputString, opts.end)
            };
          } else if (typeof opts.endIndex === "number") {
            end = this.positionInside(opts.endIndex);
          } else if (typeof opts.index === "number") {
            end = this.positionInside(opts.index + 1);
          }
        }
        if (end.line < start.line || end.line === start.line && end.column <= start.column) {
          end = {
            column: start.column + 1,
            line: start.line,
            offset: start.offset + 1
          };
        }
        return { end, start };
      }
      raw(prop, defaultType) {
        let str = new Stringifier();
        return str.raw(this, prop, defaultType);
      }
      remove() {
        if (this.parent) {
          this.parent.removeChild(this);
        }
        this.parent = void 0;
        return this;
      }
      replaceWith(...nodes) {
        if (this.parent) {
          let bookmark = this;
          let foundSelf = false;
          for (let node of nodes) {
            if (node === this) {
              foundSelf = true;
            } else if (foundSelf) {
              this.parent.insertAfter(bookmark, node);
              bookmark = node;
            } else {
              this.parent.insertBefore(bookmark, node);
            }
          }
          if (!foundSelf) {
            this.remove();
          }
        }
        return this;
      }
      root() {
        let result = this;
        while (result.parent && result.parent.type !== "document") {
          result = result.parent;
        }
        return result;
      }
      toJSON(_, inputs) {
        let emitInputs = inputs == null;
        inputs = inputs || /* @__PURE__ */ new Map();
        let holderOfRoot = [];
        let queue = [[this, holderOfRoot, 0]];
        for (let step = 0; step < queue.length; step++) {
          let [node, holder, key2] = queue[step];
          let fixed2 = {};
          holder[key2] = fixed2;
          for (let name in node) {
            if (!Object.prototype.hasOwnProperty.call(node, name)) {
              continue;
            }
            if (name === "parent" || name === "proxyCache") continue;
            let value = node[name];
            if (Array.isArray(value)) {
              let fixedArray = [];
              fixed2[name] = fixedArray;
              for (let i = 0; i < value.length; i++) {
                let item = value[i];
                if (typeof item === "object" && item.toJSON) {
                  if (item.toJSON === _Node.prototype.toJSON) {
                    queue.push([item, fixedArray, i]);
                  } else {
                    fixedArray[i] = item.toJSON(null, inputs);
                  }
                } else {
                  fixedArray[i] = item;
                }
              }
            } else if (typeof value === "object" && value.toJSON) {
              if (value.toJSON === _Node.prototype.toJSON) {
                queue.push([value, fixed2, name]);
              } else {
                fixed2[name] = value.toJSON(null, inputs);
              }
            } else if (name === "source") {
              if (value == null) continue;
              let inputId = inputs.get(value.input);
              if (inputId == null) {
                inputId = inputs.size;
                inputs.set(value.input, inputId);
              }
              fixed2[name] = {
                end: value.end,
                inputId,
                start: value.start
              };
            } else {
              fixed2[name] = value;
            }
          }
        }
        let fixed = holderOfRoot[0];
        if (emitInputs) {
          fixed.inputs = [...inputs.keys()].map((input2) => input2.toJSON());
        }
        return fixed;
      }
      toProxy() {
        if (!this.proxyCache) {
          this.proxyCache = new Proxy(this, this.getProxyProcessor());
        }
        return this.proxyCache;
      }
      toString(stringifier = stringify2) {
        if (stringifier.stringify) stringifier = stringifier.stringify;
        let result = "";
        stringifier(this, (i) => {
          result += i;
        });
        return result;
      }
      warn(result, text2, opts = {}) {
        let data = { node: this };
        for (let i in opts) data[i] = opts[i];
        return result.warn(text2, data);
      }
    };
    module2.exports = Node2;
    Node2.default = Node2;
  }
});

// node_modules/postcss/lib/comment.js
var require_comment = __commonJS({
  "node_modules/postcss/lib/comment.js"(exports3, module2) {
    "use strict";
    var Node2 = require_node();
    var Comment2 = class extends Node2 {
      constructor(defaults) {
        super(defaults);
        this.type = "comment";
      }
    };
    module2.exports = Comment2;
    Comment2.default = Comment2;
  }
});

// node_modules/postcss/lib/declaration.js
var require_declaration = __commonJS({
  "node_modules/postcss/lib/declaration.js"(exports3, module2) {
    "use strict";
    var Node2 = require_node();
    var Declaration2 = class extends Node2 {
      get variable() {
        return this.prop.startsWith("--") || this.prop[0] === "$";
      }
      constructor(defaults) {
        if (defaults && typeof defaults.value !== "undefined" && typeof defaults.value !== "string") {
          defaults = { ...defaults, value: String(defaults.value) };
        }
        super(defaults);
        this.type = "decl";
      }
    };
    module2.exports = Declaration2;
    Declaration2.default = Declaration2;
  }
});

// node_modules/postcss/lib/container.js
var require_container = __commonJS({
  "node_modules/postcss/lib/container.js"(exports3, module2) {
    "use strict";
    var Comment2 = require_comment();
    var Declaration2 = require_declaration();
    var Node2 = require_node();
    var { isClean, my } = require_symbols();
    var AtRule2;
    var parse4;
    var Root2;
    var Rule2;
    function cleanSource(nodes) {
      let stack = nodes.slice();
      while (stack.length > 0) {
        let node = stack.pop();
        delete node.source;
        if (node.nodes) {
          node.nodes = node.nodes.slice();
          for (let i of node.nodes) stack.push(i);
        }
      }
      return nodes.slice();
    }
    function markTreeDirty(node) {
      let stack = [node];
      while (stack.length > 0) {
        let next = stack.pop();
        next[isClean] = false;
        if (next.proxyOf.nodes) {
          for (let i of next.proxyOf.nodes) stack.push(i);
        }
      }
    }
    var Container2 = class _Container extends Node2 {
      get first() {
        if (!this.proxyOf.nodes) return void 0;
        return this.proxyOf.nodes[0];
      }
      get last() {
        if (!this.proxyOf.nodes) return void 0;
        return this.proxyOf.nodes[this.proxyOf.nodes.length - 1];
      }
      append(...children) {
        for (let child of children) {
          let nodes = this.normalize(child, this.last);
          for (let node of nodes) this.proxyOf.nodes.push(node);
        }
        this.markDirty();
        return this;
      }
      cleanRaws(keepBetween) {
        let stack = [this];
        while (stack.length > 0) {
          let node = stack.pop();
          if (node !== this && node.cleanRaws !== _Container.prototype.cleanRaws) {
            node.cleanRaws(keepBetween);
            continue;
          }
          Node2.prototype.cleanRaws.call(node, keepBetween);
          if (node.nodes) {
            for (let child of node.nodes) stack.push(child);
          }
        }
      }
      each(callback) {
        if (!this.proxyOf.nodes) return void 0;
        let iterator = this.getIterator();
        let index, result;
        while (this.indexes[iterator] < this.proxyOf.nodes.length) {
          index = this.indexes[iterator];
          result = callback(this.proxyOf.nodes[index], index);
          if (result === false) break;
          this.indexes[iterator] += 1;
        }
        delete this.indexes[iterator];
        return result;
      }
      every(condition) {
        return this.nodes.every(condition);
      }
      getIterator() {
        if (!this.lastEach) this.lastEach = 0;
        if (!this.indexes) this.indexes = {};
        this.lastEach += 1;
        let iterator = this.lastEach;
        this.indexes[iterator] = 0;
        return iterator;
      }
      getProxyProcessor() {
        return {
          get(node, prop) {
            if (prop === "proxyOf") {
              return node;
            } else if (!node[prop]) {
              return node[prop];
            } else if (prop === "each" || typeof prop === "string" && prop.startsWith("walk")) {
              return (...args) => {
                return node[prop](
                  ...args.map((i) => {
                    if (typeof i === "function") {
                      return (child, index) => i(child.toProxy(), index);
                    } else {
                      return i;
                    }
                  })
                );
              };
            } else if (prop === "every" || prop === "some") {
              return (cb) => {
                return node[prop](
                  (child, ...other) => cb(child.toProxy(), ...other)
                );
              };
            } else if (prop === "root") {
              return () => node.root().toProxy();
            } else if (prop === "nodes") {
              return node.nodes.map((i) => i.toProxy());
            } else if (prop === "first" || prop === "last") {
              return node[prop].toProxy();
            } else {
              return node[prop];
            }
          },
          set(node, prop, value) {
            if (node[prop] === value) return true;
            node[prop] = value;
            if (prop === "name" || prop === "params" || prop === "selector") {
              node.markDirty();
            }
            return true;
          }
        };
      }
      index(child) {
        if (typeof child === "number") return child;
        if (child.proxyOf) child = child.proxyOf;
        return this.proxyOf.nodes.indexOf(child);
      }
      insertAfter(exist, add) {
        let existIndex = this.index(exist);
        let nodes = this.normalize(add, this.proxyOf.nodes[existIndex]).reverse();
        existIndex = this.index(exist);
        for (let node of nodes) this.proxyOf.nodes.splice(existIndex + 1, 0, node);
        let index;
        for (let id in this.indexes) {
          index = this.indexes[id];
          if (existIndex < index) {
            this.indexes[id] = index + nodes.length;
          }
        }
        this.markDirty();
        return this;
      }
      insertBefore(exist, add) {
        let existIndex = this.index(exist);
        let type = existIndex === 0 ? "prepend" : false;
        let nodes = this.normalize(
          add,
          this.proxyOf.nodes[existIndex],
          type
        ).reverse();
        existIndex = this.index(exist);
        for (let node of nodes) this.proxyOf.nodes.splice(existIndex, 0, node);
        let index;
        for (let id in this.indexes) {
          index = this.indexes[id];
          if (existIndex <= index) {
            this.indexes[id] = index + nodes.length;
          }
        }
        this.markDirty();
        return this;
      }
      normalize(nodes, sample) {
        if (typeof nodes === "string") {
          nodes = cleanSource(parse4(nodes).nodes);
        } else if (typeof nodes === "undefined") {
          nodes = [];
        } else if (Array.isArray(nodes)) {
          nodes = nodes.slice(0);
          for (let i of nodes) {
            if (i.parent) i.parent.removeChild(i, "ignore");
          }
        } else if (nodes.type === "root" && this.type !== "document") {
          nodes = nodes.nodes.slice(0);
          for (let i of nodes) {
            if (i.parent) i.parent.removeChild(i, "ignore");
          }
        } else if (nodes.type) {
          nodes = [nodes];
        } else if (nodes.prop) {
          if (typeof nodes.value === "undefined") {
            throw new Error("Value field is missed in node creation");
          } else if (typeof nodes.value !== "string") {
            nodes.value = String(nodes.value);
          }
          nodes = [new Declaration2(nodes)];
        } else if (nodes.selector || nodes.selectors) {
          nodes = [new Rule2(nodes)];
        } else if (nodes.name) {
          nodes = [new AtRule2(nodes)];
        } else if (nodes.text) {
          nodes = [new Comment2(nodes)];
        } else {
          throw new Error("Unknown node type in node creation");
        }
        let processed = nodes.map((i) => {
          if (!i[my]) _Container.rebuild(i);
          i = i.proxyOf;
          if (i.parent) i.parent.removeChild(i);
          if (i[isClean]) markTreeDirty(i);
          if (!i.raws) i.raws = {};
          if (typeof i.raws.before === "undefined") {
            if (sample && typeof sample.raws.before !== "undefined") {
              i.raws.before = sample.raws.before.replace(/\S/g, "");
            }
          }
          i.parent = this.proxyOf;
          return i;
        });
        return processed;
      }
      prepend(...children) {
        children = children.reverse();
        for (let child of children) {
          let nodes = this.normalize(child, this.first, "prepend").reverse();
          for (let node of nodes) this.proxyOf.nodes.unshift(node);
          for (let id in this.indexes) {
            this.indexes[id] = this.indexes[id] + nodes.length;
          }
        }
        this.markDirty();
        return this;
      }
      push(child) {
        child.parent = this;
        this.proxyOf.nodes.push(child);
        return this;
      }
      removeAll() {
        for (let node of this.proxyOf.nodes) node.parent = void 0;
        this.proxyOf.nodes = [];
        this.markDirty();
        return this;
      }
      removeChild(child) {
        child = this.index(child);
        this.proxyOf.nodes[child].parent = void 0;
        this.proxyOf.nodes.splice(child, 1);
        let index;
        for (let id in this.indexes) {
          index = this.indexes[id];
          if (index >= child) {
            this.indexes[id] = index - 1;
          }
        }
        this.markDirty();
        return this;
      }
      replaceValues(pattern, opts, callback) {
        if (!callback) {
          callback = opts;
          opts = {};
        }
        this.walkDecls((decl2) => {
          if (opts.props && !opts.props.includes(decl2.prop)) return;
          if (opts.fast && !decl2.value.includes(opts.fast)) return;
          decl2.value = decl2.value.replace(pattern, callback);
        });
        this.markDirty();
        return this;
      }
      some(condition) {
        return this.nodes.some(condition);
      }
      walk(callback) {
        if (!this.proxyOf.nodes) return void 0;
        let stack = [{ iterator: this.getIterator(), node: this.proxyOf }];
        while (stack.length > 0) {
          let { iterator, node } = stack[stack.length - 1];
          let index = node.indexes[iterator];
          if (index >= node.proxyOf.nodes.length) {
            delete node.indexes[iterator];
            stack.pop();
            let parent = stack[stack.length - 1];
            if (parent) parent.node.indexes[parent.iterator] += 1;
            continue;
          }
          let child = node.proxyOf.nodes[index];
          let result;
          try {
            result = callback(child, index);
          } catch (e) {
            throw child.addToError(e);
          }
          if (result === false) {
            for (let opened of stack) {
              delete opened.node.indexes[opened.iterator];
            }
            return false;
          }
          if (child.walk && child.proxyOf.nodes) {
            stack.push({ iterator: child.getIterator(), node: child });
          } else {
            node.indexes[iterator] += 1;
          }
        }
        return void 0;
      }
      walkAtRules(name, callback) {
        if (!callback) {
          callback = name;
          return this.walk((child, i) => {
            if (child.type === "atrule") {
              return callback(child, i);
            }
          });
        }
        if (name instanceof RegExp) {
          return this.walk((child, i) => {
            if (child.type === "atrule" && name.test(child.name)) {
              return callback(child, i);
            }
          });
        }
        return this.walk((child, i) => {
          if (child.type === "atrule" && child.name === name) {
            return callback(child, i);
          }
        });
      }
      walkComments(callback) {
        return this.walk((child, i) => {
          if (child.type === "comment") {
            return callback(child, i);
          }
        });
      }
      walkDecls(prop, callback) {
        if (!callback) {
          callback = prop;
          return this.walk((child, i) => {
            if (child.type === "decl") {
              return callback(child, i);
            }
          });
        }
        if (prop instanceof RegExp) {
          return this.walk((child, i) => {
            if (child.type === "decl" && prop.test(child.prop)) {
              return callback(child, i);
            }
          });
        }
        return this.walk((child, i) => {
          if (child.type === "decl" && child.prop === prop) {
            return callback(child, i);
          }
        });
      }
      walkRules(selector, callback) {
        if (!callback) {
          callback = selector;
          return this.walk((child, i) => {
            if (child.type === "rule") {
              return callback(child, i);
            }
          });
        }
        if (selector instanceof RegExp) {
          return this.walk((child, i) => {
            if (child.type === "rule" && selector.test(child.selector)) {
              return callback(child, i);
            }
          });
        }
        return this.walk((child, i) => {
          if (child.type === "rule" && child.selector === selector) {
            return callback(child, i);
          }
        });
      }
    };
    Container2.registerParse = (dependant) => {
      parse4 = dependant;
    };
    Container2.registerRule = (dependant) => {
      Rule2 = dependant;
    };
    Container2.registerAtRule = (dependant) => {
      AtRule2 = dependant;
    };
    Container2.registerRoot = (dependant) => {
      Root2 = dependant;
    };
    module2.exports = Container2;
    Container2.default = Container2;
    Container2.rebuild = (node) => {
      let stack = [node];
      while (stack.length > 0) {
        let next = stack.pop();
        if (next.type === "atrule") {
          Object.setPrototypeOf(next, AtRule2.prototype);
        } else if (next.type === "rule") {
          Object.setPrototypeOf(next, Rule2.prototype);
        } else if (next.type === "decl") {
          Object.setPrototypeOf(next, Declaration2.prototype);
        } else if (next.type === "comment") {
          Object.setPrototypeOf(next, Comment2.prototype);
        } else if (next.type === "root") {
          Object.setPrototypeOf(next, Root2.prototype);
        }
        next[my] = true;
        if (next.nodes) {
          for (let child of next.nodes) stack.push(child);
        }
      }
    };
  }
});

// node_modules/postcss/lib/at-rule.js
var require_at_rule = __commonJS({
  "node_modules/postcss/lib/at-rule.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var AtRule2 = class extends Container2 {
      constructor(defaults) {
        super(defaults);
        this.type = "atrule";
      }
      append(...children) {
        if (!this.proxyOf.nodes) this.nodes = [];
        return super.append(...children);
      }
      prepend(...children) {
        if (!this.proxyOf.nodes) this.nodes = [];
        return super.prepend(...children);
      }
    };
    module2.exports = AtRule2;
    AtRule2.default = AtRule2;
    Container2.registerAtRule(AtRule2);
  }
});

// node_modules/postcss/lib/document.js
var require_document = __commonJS({
  "node_modules/postcss/lib/document.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var LazyResult;
    var Processor2;
    var Document2 = class extends Container2 {
      constructor(defaults) {
        super({ type: "document", ...defaults });
        if (!this.nodes) {
          this.nodes = [];
        }
      }
      toResult(opts = {}) {
        let lazy = new LazyResult(new Processor2(), this, opts);
        return lazy.stringify();
      }
    };
    Document2.registerLazyResult = (dependant) => {
      LazyResult = dependant;
    };
    Document2.registerProcessor = (dependant) => {
      Processor2 = dependant;
    };
    module2.exports = Document2;
    Document2.default = Document2;
  }
});

// node_modules/nanoid/non-secure/index.cjs
var require_non_secure = __commonJS({
  "node_modules/nanoid/non-secure/index.cjs"(exports3, module2) {
    var urlAlphabet = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict";
    var customAlphabet = (alphabet, defaultSize = 21) => {
      return (size = defaultSize) => {
        let id = "";
        let i = size | 0;
        while (i-- > 0) {
          id += alphabet[Math.random() * alphabet.length | 0];
        }
        return id;
      };
    };
    var nanoid = (size = 21) => {
      let id = "";
      let i = size | 0;
      while (i-- > 0) {
        id += urlAlphabet[Math.random() * 64 | 0];
      }
      return id;
    };
    module2.exports = { nanoid, customAlphabet };
  }
});

// node_modules/source-map-js/lib/base64.js
var require_base64 = __commonJS({
  "node_modules/source-map-js/lib/base64.js"(exports3) {
    var intToCharMap = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("");
    exports3.encode = function(number) {
      if (0 <= number && number < intToCharMap.length) {
        return intToCharMap[number];
      }
      throw new TypeError("Must be between 0 and 63: " + number);
    };
    exports3.decode = function(charCode) {
      var bigA = 65;
      var bigZ = 90;
      var littleA = 97;
      var littleZ = 122;
      var zero = 48;
      var nine = 57;
      var plus = 43;
      var slash = 47;
      var littleOffset = 26;
      var numberOffset = 52;
      if (bigA <= charCode && charCode <= bigZ) {
        return charCode - bigA;
      }
      if (littleA <= charCode && charCode <= littleZ) {
        return charCode - littleA + littleOffset;
      }
      if (zero <= charCode && charCode <= nine) {
        return charCode - zero + numberOffset;
      }
      if (charCode == plus) {
        return 62;
      }
      if (charCode == slash) {
        return 63;
      }
      return -1;
    };
  }
});

// node_modules/source-map-js/lib/base64-vlq.js
var require_base64_vlq = __commonJS({
  "node_modules/source-map-js/lib/base64-vlq.js"(exports3) {
    var base64 = require_base64();
    var VLQ_BASE_SHIFT = 5;
    var VLQ_BASE = 1 << VLQ_BASE_SHIFT;
    var VLQ_BASE_MASK = VLQ_BASE - 1;
    var VLQ_CONTINUATION_BIT = VLQ_BASE;
    function toVLQSigned(aValue) {
      return aValue < 0 ? (-aValue << 1) + 1 : (aValue << 1) + 0;
    }
    function fromVLQSigned(aValue) {
      var isNegative = (aValue & 1) === 1;
      var shifted = aValue >>> 1;
      return isNegative ? -shifted : shifted;
    }
    exports3.encode = function base64VLQ_encode(aValue) {
      var encoded = "";
      var digit;
      var vlq = toVLQSigned(aValue);
      do {
        digit = vlq & VLQ_BASE_MASK;
        vlq >>>= VLQ_BASE_SHIFT;
        if (vlq > 0) {
          digit |= VLQ_CONTINUATION_BIT;
        }
        encoded += base64.encode(digit);
      } while (vlq > 0);
      return encoded;
    };
    exports3.decode = function base64VLQ_decode(aStr, aIndex, aOutParam) {
      var strLen = aStr.length;
      var result = 0;
      var shift = 0;
      var continuation, digit;
      do {
        if (aIndex >= strLen) {
          throw new Error("Expected more digits in base 64 VLQ value.");
        }
        digit = base64.decode(aStr.charCodeAt(aIndex++));
        if (digit === -1) {
          throw new Error("Invalid base64 digit: " + aStr.charAt(aIndex - 1));
        }
        continuation = !!(digit & VLQ_CONTINUATION_BIT);
        digit &= VLQ_BASE_MASK;
        result = result + (digit << shift);
        shift += VLQ_BASE_SHIFT;
      } while (continuation);
      aOutParam.value = fromVLQSigned(result);
      aOutParam.rest = aIndex;
    };
  }
});

// node_modules/source-map-js/lib/util.js
var require_util = __commonJS({
  "node_modules/source-map-js/lib/util.js"(exports3) {
    function getArg(aArgs, aName, aDefaultValue) {
      if (aName in aArgs) {
        return aArgs[aName];
      } else if (arguments.length === 3) {
        return aDefaultValue;
      } else {
        throw new Error('"' + aName + '" is a required argument.');
      }
    }
    exports3.getArg = getArg;
    var urlRegexp = /^(?:([\w+\-.]+):)?\/\/(?:(\w+:\w+)@)?([\w.-]*)(?::(\d+))?(.*)$/;
    var dataUrlRegexp = /^data:.+\,.+$/;
    function urlParse(aUrl) {
      var match = aUrl.match(urlRegexp);
      if (!match) {
        return null;
      }
      return {
        scheme: match[1],
        auth: match[2],
        host: match[3],
        port: match[4],
        path: match[5]
      };
    }
    exports3.urlParse = urlParse;
    function urlGenerate(aParsedUrl) {
      var url = "";
      if (aParsedUrl.scheme) {
        url += aParsedUrl.scheme + ":";
      }
      url += "//";
      if (aParsedUrl.auth) {
        url += aParsedUrl.auth + "@";
      }
      if (aParsedUrl.host) {
        url += aParsedUrl.host;
      }
      if (aParsedUrl.port) {
        url += ":" + aParsedUrl.port;
      }
      if (aParsedUrl.path) {
        url += aParsedUrl.path;
      }
      return url;
    }
    exports3.urlGenerate = urlGenerate;
    var MAX_CACHED_INPUTS = 32;
    function lruMemoize(f) {
      var cache = [];
      return function(input2) {
        for (var i = 0; i < cache.length; i++) {
          if (cache[i].input === input2) {
            var temp = cache[0];
            cache[0] = cache[i];
            cache[i] = temp;
            return cache[0].result;
          }
        }
        var result = f(input2);
        cache.unshift({
          input: input2,
          result
        });
        if (cache.length > MAX_CACHED_INPUTS) {
          cache.pop();
        }
        return result;
      };
    }
    var normalize2 = lruMemoize(function normalize3(aPath) {
      var path = aPath;
      var url = urlParse(aPath);
      if (url) {
        if (!url.path) {
          return aPath;
        }
        path = url.path;
      }
      var isAbsolute2 = exports3.isAbsolute(path);
      var parts = [];
      var start = 0;
      var i = 0;
      while (true) {
        start = i;
        i = path.indexOf("/", start);
        if (i === -1) {
          parts.push(path.slice(start));
          break;
        } else {
          parts.push(path.slice(start, i));
          while (i < path.length && path[i] === "/") {
            i++;
          }
        }
      }
      for (var part, up = 0, i = parts.length - 1; i >= 0; i--) {
        part = parts[i];
        if (part === ".") {
          parts.splice(i, 1);
        } else if (part === "..") {
          up++;
        } else if (up > 0) {
          if (part === "") {
            parts.splice(i + 1, up);
            up = 0;
          } else {
            parts.splice(i, 2);
            up--;
          }
        }
      }
      path = parts.join("/");
      if (path === "") {
        path = isAbsolute2 ? "/" : ".";
      }
      if (url) {
        url.path = path;
        return urlGenerate(url);
      }
      return path;
    });
    exports3.normalize = normalize2;
    function join8(aRoot, aPath) {
      if (aRoot === "") {
        aRoot = ".";
      }
      if (aPath === "") {
        aPath = ".";
      }
      var aPathUrl = urlParse(aPath);
      var aRootUrl = urlParse(aRoot);
      if (aRootUrl) {
        aRoot = aRootUrl.path || "/";
      }
      if (aPathUrl && !aPathUrl.scheme) {
        if (aRootUrl) {
          aPathUrl.scheme = aRootUrl.scheme;
        }
        return urlGenerate(aPathUrl);
      }
      if (aPathUrl || aPath.match(dataUrlRegexp)) {
        return aPath;
      }
      if (aRootUrl && !aRootUrl.host && !aRootUrl.path) {
        aRootUrl.host = aPath;
        return urlGenerate(aRootUrl);
      }
      var joined = aPath.charAt(0) === "/" ? aPath : normalize2(aRoot.replace(/\/+$/, "") + "/" + aPath);
      if (aRootUrl) {
        aRootUrl.path = joined;
        return urlGenerate(aRootUrl);
      }
      return joined;
    }
    exports3.join = join8;
    exports3.isAbsolute = function(aPath) {
      return aPath.charAt(0) === "/" || urlRegexp.test(aPath);
    };
    function relative6(aRoot, aPath) {
      if (aRoot === "") {
        aRoot = ".";
      }
      aRoot = aRoot.replace(/\/$/, "");
      var level = 0;
      while (aPath.indexOf(aRoot + "/") !== 0) {
        var index = aRoot.lastIndexOf("/");
        if (index < 0) {
          return aPath;
        }
        aRoot = aRoot.slice(0, index);
        if (aRoot.match(/^([^\/]+:\/)?\/*$/)) {
          return aPath;
        }
        ++level;
      }
      return Array(level + 1).join("../") + aPath.substr(aRoot.length + 1);
    }
    exports3.relative = relative6;
    var supportsNullProto = (function() {
      var obj = /* @__PURE__ */ Object.create(null);
      return !("__proto__" in obj);
    })();
    function identity(s) {
      return s;
    }
    function toSetString(aStr) {
      if (isProtoString(aStr)) {
        return "$" + aStr;
      }
      return aStr;
    }
    exports3.toSetString = supportsNullProto ? identity : toSetString;
    function fromSetString(aStr) {
      if (isProtoString(aStr)) {
        return aStr.slice(1);
      }
      return aStr;
    }
    exports3.fromSetString = supportsNullProto ? identity : fromSetString;
    function isProtoString(s) {
      if (!s) {
        return false;
      }
      var length = s.length;
      if (length < 9) {
        return false;
      }
      if (s.charCodeAt(length - 1) !== 95 || s.charCodeAt(length - 2) !== 95 || s.charCodeAt(length - 3) !== 111 || s.charCodeAt(length - 4) !== 116 || s.charCodeAt(length - 5) !== 111 || s.charCodeAt(length - 6) !== 114 || s.charCodeAt(length - 7) !== 112 || s.charCodeAt(length - 8) !== 95 || s.charCodeAt(length - 9) !== 95) {
        return false;
      }
      for (var i = length - 10; i >= 0; i--) {
        if (s.charCodeAt(i) !== 36) {
          return false;
        }
      }
      return true;
    }
    function compareByOriginalPositions(mappingA, mappingB, onlyCompareOriginal) {
      var cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0 || onlyCompareOriginal) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports3.compareByOriginalPositions = compareByOriginalPositions;
    function compareByOriginalPositionsNoSource(mappingA, mappingB, onlyCompareOriginal) {
      var cmp;
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0 || onlyCompareOriginal) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports3.compareByOriginalPositionsNoSource = compareByOriginalPositionsNoSource;
    function compareByGeneratedPositionsDeflated(mappingA, mappingB, onlyCompareGenerated) {
      var cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0 || onlyCompareGenerated) {
        return cmp;
      }
      cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports3.compareByGeneratedPositionsDeflated = compareByGeneratedPositionsDeflated;
    function compareByGeneratedPositionsDeflatedNoLine(mappingA, mappingB, onlyCompareGenerated) {
      var cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0 || onlyCompareGenerated) {
        return cmp;
      }
      cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports3.compareByGeneratedPositionsDeflatedNoLine = compareByGeneratedPositionsDeflatedNoLine;
    function strcmp(aStr1, aStr2) {
      if (aStr1 === aStr2) {
        return 0;
      }
      if (aStr1 === null) {
        return 1;
      }
      if (aStr2 === null) {
        return -1;
      }
      if (aStr1 > aStr2) {
        return 1;
      }
      return -1;
    }
    function compareByGeneratedPositionsInflated(mappingA, mappingB) {
      var cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports3.compareByGeneratedPositionsInflated = compareByGeneratedPositionsInflated;
    function parseSourceMapInput(str) {
      return JSON.parse(str.replace(/^\)]}'[^\n]*\n/, ""));
    }
    exports3.parseSourceMapInput = parseSourceMapInput;
    function computeSourceURL(sourceRoot, sourceURL, sourceMapURL) {
      sourceURL = sourceURL || "";
      if (sourceRoot) {
        if (sourceRoot[sourceRoot.length - 1] !== "/" && sourceURL[0] !== "/") {
          sourceRoot += "/";
        }
        sourceURL = sourceRoot + sourceURL;
      }
      if (sourceMapURL) {
        var parsed = urlParse(sourceMapURL);
        if (!parsed) {
          throw new Error("sourceMapURL could not be parsed");
        }
        if (parsed.path) {
          var index = parsed.path.lastIndexOf("/");
          if (index >= 0) {
            parsed.path = parsed.path.substring(0, index + 1);
          }
        }
        sourceURL = join8(urlGenerate(parsed), sourceURL);
      }
      return normalize2(sourceURL);
    }
    exports3.computeSourceURL = computeSourceURL;
  }
});

// node_modules/source-map-js/lib/array-set.js
var require_array_set = __commonJS({
  "node_modules/source-map-js/lib/array-set.js"(exports3) {
    var util = require_util();
    var has = Object.prototype.hasOwnProperty;
    var hasNativeMap = typeof Map !== "undefined";
    function ArraySet() {
      this._array = [];
      this._set = hasNativeMap ? /* @__PURE__ */ new Map() : /* @__PURE__ */ Object.create(null);
    }
    ArraySet.fromArray = function ArraySet_fromArray(aArray, aAllowDuplicates) {
      var set = new ArraySet();
      for (var i = 0, len = aArray.length; i < len; i++) {
        set.add(aArray[i], aAllowDuplicates);
      }
      return set;
    };
    ArraySet.prototype.size = function ArraySet_size() {
      return hasNativeMap ? this._set.size : Object.getOwnPropertyNames(this._set).length;
    };
    ArraySet.prototype.add = function ArraySet_add(aStr, aAllowDuplicates) {
      var sStr = hasNativeMap ? aStr : util.toSetString(aStr);
      var isDuplicate = hasNativeMap ? this.has(aStr) : has.call(this._set, sStr);
      var idx = this._array.length;
      if (!isDuplicate || aAllowDuplicates) {
        this._array.push(aStr);
      }
      if (!isDuplicate) {
        if (hasNativeMap) {
          this._set.set(aStr, idx);
        } else {
          this._set[sStr] = idx;
        }
      }
    };
    ArraySet.prototype.has = function ArraySet_has(aStr) {
      if (hasNativeMap) {
        return this._set.has(aStr);
      } else {
        var sStr = util.toSetString(aStr);
        return has.call(this._set, sStr);
      }
    };
    ArraySet.prototype.indexOf = function ArraySet_indexOf(aStr) {
      if (hasNativeMap) {
        var idx = this._set.get(aStr);
        if (idx >= 0) {
          return idx;
        }
      } else {
        var sStr = util.toSetString(aStr);
        if (has.call(this._set, sStr)) {
          return this._set[sStr];
        }
      }
      throw new Error('"' + aStr + '" is not in the set.');
    };
    ArraySet.prototype.at = function ArraySet_at(aIdx) {
      if (aIdx >= 0 && aIdx < this._array.length) {
        return this._array[aIdx];
      }
      throw new Error("No element indexed by " + aIdx);
    };
    ArraySet.prototype.toArray = function ArraySet_toArray() {
      return this._array.slice();
    };
    exports3.ArraySet = ArraySet;
  }
});

// node_modules/source-map-js/lib/mapping-list.js
var require_mapping_list = __commonJS({
  "node_modules/source-map-js/lib/mapping-list.js"(exports3) {
    var util = require_util();
    function generatedPositionAfter(mappingA, mappingB) {
      var lineA = mappingA.generatedLine;
      var lineB = mappingB.generatedLine;
      var columnA = mappingA.generatedColumn;
      var columnB = mappingB.generatedColumn;
      return lineB > lineA || lineB == lineA && columnB >= columnA || util.compareByGeneratedPositionsInflated(mappingA, mappingB) <= 0;
    }
    function MappingList() {
      this._array = [];
      this._sorted = true;
      this._last = { generatedLine: -1, generatedColumn: 0 };
    }
    MappingList.prototype.unsortedForEach = function MappingList_forEach(aCallback, aThisArg) {
      this._array.forEach(aCallback, aThisArg);
    };
    MappingList.prototype.add = function MappingList_add(aMapping) {
      if (generatedPositionAfter(this._last, aMapping)) {
        this._last = aMapping;
        this._array.push(aMapping);
      } else {
        this._sorted = false;
        this._array.push(aMapping);
      }
    };
    MappingList.prototype.toArray = function MappingList_toArray() {
      if (!this._sorted) {
        this._array.sort(util.compareByGeneratedPositionsInflated);
        this._sorted = true;
      }
      return this._array;
    };
    exports3.MappingList = MappingList;
  }
});

// node_modules/source-map-js/lib/source-map-generator.js
var require_source_map_generator = __commonJS({
  "node_modules/source-map-js/lib/source-map-generator.js"(exports3) {
    var base64VLQ = require_base64_vlq();
    var util = require_util();
    var ArraySet = require_array_set().ArraySet;
    var MappingList = require_mapping_list().MappingList;
    function SourceMapGenerator(aArgs) {
      if (!aArgs) {
        aArgs = {};
      }
      this._file = util.getArg(aArgs, "file", null);
      this._sourceRoot = util.getArg(aArgs, "sourceRoot", null);
      this._skipValidation = util.getArg(aArgs, "skipValidation", false);
      this._ignoreInvalidMapping = util.getArg(
        aArgs,
        "ignoreInvalidMapping",
        false
      );
      this._sources = new ArraySet();
      this._names = new ArraySet();
      this._mappings = new MappingList();
      this._sourcesContents = null;
      this._ignoredSources = null;
      this._fromSourceMapContents = null;
    }
    SourceMapGenerator.prototype._version = 3;
    SourceMapGenerator.fromSourceMap = function SourceMapGenerator_fromSourceMap(aSourceMapConsumer, generatorOps) {
      var sourceRoot = aSourceMapConsumer.sourceRoot;
      var generator = new SourceMapGenerator(
        Object.assign(generatorOps || {}, {
          file: aSourceMapConsumer.file,
          sourceRoot
        })
      );
      aSourceMapConsumer.eachMapping(function(mapping) {
        var newMapping = {
          generated: {
            line: mapping.generatedLine,
            column: mapping.generatedColumn
          }
        };
        if (mapping.source != null) {
          newMapping.source = mapping.source;
          if (sourceRoot != null) {
            newMapping.source = util.relative(sourceRoot, newMapping.source);
          }
          newMapping.original = {
            line: mapping.originalLine,
            column: mapping.originalColumn
          };
          if (mapping.name != null) {
            newMapping.name = mapping.name;
          }
        }
        generator.addMapping(newMapping);
      });
      var isIgnored = [];
      (aSourceMapConsumer.ignoreList || []).forEach(function(index) {
        isIgnored[index] = true;
      });
      var contents = /* @__PURE__ */ Object.create(null);
      aSourceMapConsumer.sources.forEach(function(sourceFile, index) {
        var sourceRelative = sourceFile;
        if (sourceRoot != null) {
          sourceRelative = util.relative(sourceRoot, sourceFile);
        }
        if (!generator._sources.has(sourceRelative)) {
          generator._sources.add(sourceRelative);
        }
        var content = aSourceMapConsumer.sourceContentFor(sourceFile, true);
        if (content != null) {
          generator.setSourceContent(sourceFile, content);
        }
        if (isIgnored[index]) {
          generator._setIgnored(sourceRelative);
        }
        if (sourceRoot != null) {
          var key2 = util.toSetString(sourceRelative);
          if (content != null || !Object.prototype.hasOwnProperty.call(contents, key2)) {
            contents[key2] = content == null ? null : content;
          }
        }
      });
      if (sourceRoot != null) {
        generator._fromSourceMapContents = contents;
      }
      return generator;
    };
    SourceMapGenerator.prototype.addMapping = function SourceMapGenerator_addMapping(aArgs) {
      var generated = util.getArg(aArgs, "generated");
      var original = util.getArg(aArgs, "original", null);
      var source = util.getArg(aArgs, "source", null);
      var name = util.getArg(aArgs, "name", null);
      if (!this._skipValidation) {
        if (this._validateMapping(generated, original, source, name) === false) {
          return;
        }
      }
      if (source != null) {
        source = String(source);
        if (!this._sources.has(source)) {
          this._sources.add(source);
        }
      }
      if (name != null) {
        name = String(name);
        if (!this._names.has(name)) {
          this._names.add(name);
        }
      }
      this._mappings.add({
        generatedLine: generated.line,
        generatedColumn: generated.column,
        originalLine: original != null && original.line,
        originalColumn: original != null && original.column,
        source,
        name
      });
    };
    SourceMapGenerator.prototype.setSourceContent = function SourceMapGenerator_setSourceContent(aSourceFile, aSourceContent) {
      this._fromSourceMapContents = null;
      var source = aSourceFile;
      if (this._sourceRoot != null) {
        source = util.relative(this._sourceRoot, source);
      }
      if (aSourceContent != null) {
        if (!this._sourcesContents) {
          this._sourcesContents = /* @__PURE__ */ Object.create(null);
        }
        this._sourcesContents[util.toSetString(source)] = aSourceContent;
      } else if (this._sourcesContents) {
        delete this._sourcesContents[util.toSetString(source)];
        if (Object.keys(this._sourcesContents).length === 0) {
          this._sourcesContents = null;
        }
      }
    };
    SourceMapGenerator.prototype._setIgnored = function SourceMapGenerator_setIgnored(aSource) {
      if (!this._ignoredSources) {
        this._ignoredSources = /* @__PURE__ */ Object.create(null);
      }
      this._ignoredSources[util.toSetString(aSource)] = true;
    };
    SourceMapGenerator.prototype.applySourceMap = function SourceMapGenerator_applySourceMap(aSourceMapConsumer, aSourceFile, aSourceMapPath) {
      this._fromSourceMapContents = null;
      var sourceFile = aSourceFile;
      if (aSourceFile == null) {
        if (aSourceMapConsumer.file == null) {
          throw new Error(
            `SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, or the source map's "file" property. Both were omitted.`
          );
        }
        sourceFile = aSourceMapConsumer.file;
      }
      var sourceRoot = this._sourceRoot;
      if (sourceRoot != null) {
        sourceFile = util.relative(sourceRoot, sourceFile);
      }
      var newSources = new ArraySet();
      var newNames = new ArraySet();
      this._mappings.unsortedForEach(function(mapping) {
        if (mapping.source === sourceFile && mapping.originalLine != null) {
          var original = aSourceMapConsumer.originalPositionFor({
            line: mapping.originalLine,
            column: mapping.originalColumn
          });
          if (original.source != null) {
            mapping.source = original.source;
            if (aSourceMapPath != null) {
              mapping.source = util.join(aSourceMapPath, mapping.source);
            }
            if (sourceRoot != null) {
              mapping.source = util.relative(sourceRoot, mapping.source);
            }
            mapping.originalLine = original.line;
            mapping.originalColumn = original.column;
            if (original.name != null) {
              mapping.name = original.name;
            }
          }
        }
        var source = mapping.source;
        if (source != null && !newSources.has(source)) {
          newSources.add(source);
        }
        var name = mapping.name;
        if (name != null && !newNames.has(name)) {
          newNames.add(name);
        }
      }, this);
      this._sources = newSources;
      this._names = newNames;
      aSourceMapConsumer.sources.forEach(function(sourceFile2) {
        var content = aSourceMapConsumer.sourceContentFor(sourceFile2, true);
        if (content != null) {
          if (aSourceMapPath != null) {
            sourceFile2 = util.join(aSourceMapPath, sourceFile2);
          }
          if (sourceRoot != null) {
            sourceFile2 = util.relative(sourceRoot, sourceFile2);
          }
          this.setSourceContent(sourceFile2, content);
        }
      }, this);
    };
    SourceMapGenerator.prototype._validateMapping = function SourceMapGenerator_validateMapping(aGenerated, aOriginal, aSource, aName) {
      if (aOriginal && typeof aOriginal.line !== "number" && typeof aOriginal.column !== "number") {
        var message = "original.line and original.column are not numbers -- you probably meant to omit the original mapping entirely and only map the generated position. If so, pass null for the original mapping instead of an object with empty or null values.";
        if (this._ignoreInvalidMapping) {
          if (typeof console !== "undefined" && console.warn) {
            console.warn(message);
          }
          return false;
        } else {
          throw new Error(message);
        }
      }
      if (aGenerated && "line" in aGenerated && "column" in aGenerated && aGenerated.line > 0 && aGenerated.column >= 0 && !aOriginal && !aSource && !aName) {
        return;
      } else if (aGenerated && "line" in aGenerated && "column" in aGenerated && aOriginal && "line" in aOriginal && "column" in aOriginal && aGenerated.line > 0 && aGenerated.column >= 0 && aOriginal.line > 0 && aOriginal.column >= 0 && aSource) {
        return;
      } else {
        var message = "Invalid mapping: " + JSON.stringify({
          generated: aGenerated,
          source: aSource,
          original: aOriginal,
          name: aName
        });
        if (this._ignoreInvalidMapping) {
          if (typeof console !== "undefined" && console.warn) {
            console.warn(message);
          }
          return false;
        } else {
          throw new Error(message);
        }
      }
    };
    SourceMapGenerator.prototype._serializeMappings = function SourceMapGenerator_serializeMappings() {
      var previousGeneratedColumn = 0;
      var previousGeneratedLine = 1;
      var previousOriginalColumn = 0;
      var previousOriginalLine = 0;
      var previousName = 0;
      var previousSource = 0;
      var result = "";
      var next;
      var mapping;
      var nameIdx;
      var sourceIdx;
      var mappings = this._mappings.toArray();
      for (var i = 0, len = mappings.length; i < len; i++) {
        mapping = mappings[i];
        next = "";
        if (mapping.generatedLine !== previousGeneratedLine) {
          previousGeneratedColumn = 0;
          var lineDelta = mapping.generatedLine - previousGeneratedLine;
          next += lineDelta === 1 ? ";" : ";".repeat(lineDelta);
          previousGeneratedLine = mapping.generatedLine;
        } else {
          if (i > 0) {
            if (!util.compareByGeneratedPositionsInflated(mapping, mappings[i - 1])) {
              continue;
            }
            next += ",";
          }
        }
        next += base64VLQ.encode(
          mapping.generatedColumn - previousGeneratedColumn
        );
        previousGeneratedColumn = mapping.generatedColumn;
        if (mapping.source != null) {
          sourceIdx = this._sources.indexOf(mapping.source);
          next += base64VLQ.encode(sourceIdx - previousSource);
          previousSource = sourceIdx;
          next += base64VLQ.encode(
            mapping.originalLine - 1 - previousOriginalLine
          );
          previousOriginalLine = mapping.originalLine - 1;
          next += base64VLQ.encode(
            mapping.originalColumn - previousOriginalColumn
          );
          previousOriginalColumn = mapping.originalColumn;
          if (mapping.name != null) {
            nameIdx = this._names.indexOf(mapping.name);
            next += base64VLQ.encode(nameIdx - previousName);
            previousName = nameIdx;
          }
        }
        result += next;
      }
      return result;
    };
    SourceMapGenerator.prototype._generateSourcesContent = function SourceMapGenerator_generateSourcesContent(aSources, aSourceRoot) {
      return aSources.map(function(source) {
        if (!this._sourcesContents) {
          return null;
        }
        var exact = this._fromSourceMapContents;
        if (exact) {
          var exactKey = util.toSetString(source);
          if (Object.prototype.hasOwnProperty.call(exact, exactKey)) {
            return exact[exactKey];
          }
        }
        if (aSourceRoot != null) {
          source = util.relative(aSourceRoot, source);
        }
        var key2 = util.toSetString(source);
        return Object.prototype.hasOwnProperty.call(this._sourcesContents, key2) ? this._sourcesContents[key2] : null;
      }, this);
    };
    SourceMapGenerator.prototype._generateIgnoreList = function SourceMapGenerator_generateIgnoreList(aSources) {
      var ignoreList = [];
      if (!this._ignoredSources) {
        return ignoreList;
      }
      for (var i = 0; i < aSources.length; i++) {
        if (util.toSetString(aSources[i]) in this._ignoredSources) {
          ignoreList.push(i);
        }
      }
      return ignoreList;
    };
    SourceMapGenerator.prototype.toJSON = function SourceMapGenerator_toJSON() {
      var map = {
        version: this._version,
        sources: this._sources.toArray(),
        names: this._names.toArray(),
        mappings: this._serializeMappings()
      };
      if (this._file != null) {
        map.file = this._file;
      }
      if (this._sourceRoot != null) {
        map.sourceRoot = this._sourceRoot;
      }
      if (this._sourcesContents) {
        map.sourcesContent = this._generateSourcesContent(
          map.sources,
          map.sourceRoot
        );
      }
      if (this._ignoredSources) {
        var ignoreList = this._generateIgnoreList(map.sources);
        if (ignoreList.length > 0) {
          map.ignoreList = ignoreList;
        }
      }
      return map;
    };
    SourceMapGenerator.prototype.toString = function SourceMapGenerator_toString() {
      return JSON.stringify(this.toJSON());
    };
    exports3.SourceMapGenerator = SourceMapGenerator;
  }
});

// node_modules/source-map-js/lib/binary-search.js
var require_binary_search = __commonJS({
  "node_modules/source-map-js/lib/binary-search.js"(exports3) {
    exports3.GREATEST_LOWER_BOUND = 1;
    exports3.LEAST_UPPER_BOUND = 2;
    function recursiveSearch(aLow, aHigh, aNeedle, aHaystack, aCompare, aBias) {
      var mid = Math.floor((aHigh - aLow) / 2) + aLow;
      var cmp = aCompare(aNeedle, aHaystack[mid], true);
      if (cmp === 0) {
        return mid;
      } else if (cmp > 0) {
        if (aHigh - mid > 1) {
          return recursiveSearch(mid, aHigh, aNeedle, aHaystack, aCompare, aBias);
        }
        if (aBias == exports3.LEAST_UPPER_BOUND) {
          return aHigh < aHaystack.length ? aHigh : -1;
        } else {
          return mid;
        }
      } else {
        if (mid - aLow > 1) {
          return recursiveSearch(aLow, mid, aNeedle, aHaystack, aCompare, aBias);
        }
        if (aBias == exports3.LEAST_UPPER_BOUND) {
          return mid;
        } else {
          return aLow < 0 ? -1 : aLow;
        }
      }
    }
    exports3.search = function search2(aNeedle, aHaystack, aCompare, aBias) {
      if (aHaystack.length === 0) {
        return -1;
      }
      var index = recursiveSearch(
        -1,
        aHaystack.length,
        aNeedle,
        aHaystack,
        aCompare,
        aBias || exports3.GREATEST_LOWER_BOUND
      );
      if (index < 0) {
        return -1;
      }
      while (index - 1 >= 0) {
        if (aCompare(aHaystack[index], aHaystack[index - 1], true) !== 0) {
          break;
        }
        --index;
      }
      return index;
    };
  }
});

// node_modules/source-map-js/lib/quick-sort.js
var require_quick_sort = __commonJS({
  "node_modules/source-map-js/lib/quick-sort.js"(exports3) {
    function swap(ary, x, y) {
      var temp = ary[x];
      ary[x] = ary[y];
      ary[y] = temp;
    }
    function randomIntInRange(low, high) {
      return Math.round(low + Math.random() * (high - low));
    }
    function doQuickSort0(ary, comparator, p, r) {
      if (p < r) {
        var pivotIndex = randomIntInRange(p, r);
        var i = p - 1;
        swap(ary, pivotIndex, r);
        var pivot = ary[r];
        for (var j = p; j < r; j++) {
          if (comparator(ary[j], pivot, false) <= 0) {
            i += 1;
            swap(ary, i, j);
          }
        }
        swap(ary, i + 1, j);
        var q = i + 1;
        doQuickSort0(ary, comparator, p, q - 1);
        doQuickSort0(ary, comparator, q + 1, r);
      }
    }
    function doQuickSort1(ary, comparator, p, r) {
      if (p < r) {
        var pivotIndex = randomIntInRange(p, r);
        var i = p - 1;
        swap(ary, pivotIndex, r);
        var pivot = ary[r];
        for (var j = p; j < r; j++) {
          if (comparator(ary[j], pivot, false) <= 0) {
            i += 1;
            swap(ary, i, j);
          }
        }
        swap(ary, i + 1, j);
        var q = i + 1;
        doQuickSort1(ary, comparator, p, q - 1);
        doQuickSort1(ary, comparator, q + 1, r);
      }
    }
    function doQuickSort2(ary, comparator, p, r) {
      if (p < r) {
        var pivotIndex = randomIntInRange(p, r);
        var i = p - 1;
        swap(ary, pivotIndex, r);
        var pivot = ary[r];
        for (var j = p; j < r; j++) {
          if (comparator(ary[j], pivot, false) <= 0) {
            i += 1;
            swap(ary, i, j);
          }
        }
        swap(ary, i + 1, j);
        var q = i + 1;
        doQuickSort2(ary, comparator, p, q - 1);
        doQuickSort2(ary, comparator, q + 1, r);
      }
    }
    function doQuickSort3(ary, comparator, p, r) {
      if (p < r) {
        var pivotIndex = randomIntInRange(p, r);
        var i = p - 1;
        swap(ary, pivotIndex, r);
        var pivot = ary[r];
        for (var j = p; j < r; j++) {
          if (comparator(ary[j], pivot, false) <= 0) {
            i += 1;
            swap(ary, i, j);
          }
        }
        swap(ary, i + 1, j);
        var q = i + 1;
        doQuickSort3(ary, comparator, p, q - 1);
        doQuickSort3(ary, comparator, q + 1, r);
      }
    }
    var sortCopies = [doQuickSort0, doQuickSort1, doQuickSort2, doQuickSort3];
    var nextSortCopy = 0;
    var sortCache = /* @__PURE__ */ new WeakMap();
    exports3.quickSort = function(ary, comparator, start = 0) {
      var doQuickSort = sortCache.get(comparator);
      if (doQuickSort === void 0) {
        doQuickSort = sortCopies[Math.min(nextSortCopy++, sortCopies.length - 1)];
        sortCache.set(comparator, doQuickSort);
      }
      doQuickSort(ary, comparator, start, ary.length - 1);
    };
  }
});

// node_modules/source-map-js/lib/source-map-consumer.js
var require_source_map_consumer = __commonJS({
  "node_modules/source-map-js/lib/source-map-consumer.js"(exports3) {
    var util = require_util();
    var binarySearch = require_binary_search();
    var ArraySet = require_array_set().ArraySet;
    var base64VLQ = require_base64_vlq();
    var quickSort = require_quick_sort().quickSort;
    var MAX_SECTION_OFFSET_LINE = 1e7;
    function SourceMapConsumer(aSourceMap, aSourceMapURL) {
      var sourceMap = aSourceMap;
      if (typeof aSourceMap === "string") {
        sourceMap = util.parseSourceMapInput(aSourceMap);
      }
      return sourceMap.sections != null ? new IndexedSourceMapConsumer(sourceMap, aSourceMapURL) : new BasicSourceMapConsumer(sourceMap, aSourceMapURL);
    }
    SourceMapConsumer.fromSourceMap = function(aSourceMap, aSourceMapURL) {
      return BasicSourceMapConsumer.fromSourceMap(aSourceMap, aSourceMapURL);
    };
    SourceMapConsumer.prototype._version = 3;
    SourceMapConsumer.prototype.__generatedMappings = null;
    Object.defineProperty(SourceMapConsumer.prototype, "_generatedMappings", {
      configurable: true,
      enumerable: true,
      get: function() {
        if (!this.__generatedMappings) {
          this._parseMappings(this._mappings, this.sourceRoot);
        }
        return this.__generatedMappings;
      }
    });
    SourceMapConsumer.prototype.__originalMappings = null;
    Object.defineProperty(SourceMapConsumer.prototype, "_originalMappings", {
      configurable: true,
      enumerable: true,
      get: function() {
        if (!this.__originalMappings) {
          this._parseMappings(this._mappings, this.sourceRoot);
        }
        return this.__originalMappings;
      }
    });
    SourceMapConsumer.prototype._charIsMappingSeparator = function SourceMapConsumer_charIsMappingSeparator(aStr, index) {
      var c = aStr.charAt(index);
      return c === ";" || c === ",";
    };
    SourceMapConsumer.prototype._parseMappings = function SourceMapConsumer_parseMappings(aStr, aSourceRoot) {
      throw new Error("Subclasses must implement _parseMappings");
    };
    SourceMapConsumer.GENERATED_ORDER = 1;
    SourceMapConsumer.ORIGINAL_ORDER = 2;
    SourceMapConsumer.GREATEST_LOWER_BOUND = 1;
    SourceMapConsumer.LEAST_UPPER_BOUND = 2;
    SourceMapConsumer.prototype.eachMapping = function SourceMapConsumer_eachMapping(aCallback, aContext, aOrder) {
      var context = aContext || null;
      var order = aOrder || SourceMapConsumer.GENERATED_ORDER;
      var mappings;
      switch (order) {
        case SourceMapConsumer.GENERATED_ORDER:
          mappings = this._generatedMappings;
          break;
        case SourceMapConsumer.ORIGINAL_ORDER:
          mappings = this._originalMappings;
          break;
        default:
          throw new Error("Unknown order of iteration.");
      }
      var sourceRoot = this.sourceRoot;
      var boundCallback = aCallback.bind(context);
      var names = this._names;
      var sources = this._sources;
      var sourceMapURL = this._sourceMapURL;
      for (var i = 0, n = mappings.length; i < n; i++) {
        var mapping = mappings[i];
        var source = mapping.source === null ? null : sources.at(mapping.source);
        if (source !== null) {
          source = util.computeSourceURL(sourceRoot, source, sourceMapURL);
        }
        boundCallback({
          source,
          generatedLine: mapping.generatedLine,
          generatedColumn: mapping.generatedColumn,
          originalLine: mapping.originalLine,
          originalColumn: mapping.originalColumn,
          name: mapping.name === null ? null : names.at(mapping.name)
        });
      }
    };
    SourceMapConsumer.prototype.allGeneratedPositionsFor = function SourceMapConsumer_allGeneratedPositionsFor(aArgs) {
      var line = util.getArg(aArgs, "line");
      var needle = {
        source: util.getArg(aArgs, "source"),
        originalLine: line,
        originalColumn: util.getArg(aArgs, "column", 0)
      };
      needle.source = this._findSourceIndex(needle.source);
      if (needle.source < 0) {
        return [];
      }
      var mappings = [];
      var index = this._findMapping(
        needle,
        this._originalMappings,
        "originalLine",
        "originalColumn",
        util.compareByOriginalPositions,
        binarySearch.LEAST_UPPER_BOUND
      );
      if (index >= 0) {
        var mapping = this._originalMappings[index];
        if (aArgs.column === void 0) {
          var originalLine = mapping.originalLine;
          while (mapping && mapping.source === needle.source && mapping.originalLine === originalLine) {
            mappings.push({
              line: util.getArg(mapping, "generatedLine", null),
              column: util.getArg(mapping, "generatedColumn", null),
              lastColumn: util.getArg(mapping, "lastGeneratedColumn", null)
            });
            mapping = this._originalMappings[++index];
          }
        } else {
          var originalColumn = mapping.originalColumn;
          while (mapping && mapping.source === needle.source && mapping.originalLine === line && mapping.originalColumn == originalColumn) {
            mappings.push({
              line: util.getArg(mapping, "generatedLine", null),
              column: util.getArg(mapping, "generatedColumn", null),
              lastColumn: util.getArg(mapping, "lastGeneratedColumn", null)
            });
            mapping = this._originalMappings[++index];
          }
        }
      }
      return mappings;
    };
    exports3.SourceMapConsumer = SourceMapConsumer;
    function BasicSourceMapConsumer(aSourceMap, aSourceMapURL) {
      var sourceMap = aSourceMap;
      if (typeof aSourceMap === "string") {
        sourceMap = util.parseSourceMapInput(aSourceMap);
      }
      var version = util.getArg(sourceMap, "version");
      var sources = util.getArg(sourceMap, "sources");
      var names = util.getArg(sourceMap, "names", []);
      var sourceRoot = util.getArg(sourceMap, "sourceRoot", null);
      var sourcesContent = util.getArg(sourceMap, "sourcesContent", null);
      var mappings = util.getArg(sourceMap, "mappings");
      var file = util.getArg(sourceMap, "file", null);
      if (version != this._version) {
        throw new Error("Unsupported version: " + version);
      }
      if (sourceRoot) {
        sourceRoot = util.normalize(sourceRoot);
      }
      sources = sources.map(String).map(util.normalize).map(function(source) {
        return sourceRoot && util.isAbsolute(sourceRoot) && util.isAbsolute(source) ? util.relative(sourceRoot, source) : source;
      });
      this._names = ArraySet.fromArray(names.map(String), true);
      this._sources = ArraySet.fromArray(sources, true);
      this._absoluteSources = this._sources.toArray().map(function(s) {
        return util.computeSourceURL(sourceRoot, s, aSourceMapURL);
      });
      this.sourceRoot = sourceRoot;
      this.sourcesContent = readSourcesContent(sourcesContent);
      this._mappings = mappings;
      this._sourceMapURL = aSourceMapURL;
      this.file = file;
      this.ignoreList = readIgnoreList(sourceMap, sources.length);
    }
    BasicSourceMapConsumer.prototype = Object.create(SourceMapConsumer.prototype);
    BasicSourceMapConsumer.prototype.consumer = SourceMapConsumer;
    BasicSourceMapConsumer.prototype._findSourceIndex = function(aSource) {
      var relativeSource = aSource;
      if (this.sourceRoot != null) {
        relativeSource = util.relative(this.sourceRoot, relativeSource);
      }
      if (this._sources.has(relativeSource)) {
        return this._sources.indexOf(relativeSource);
      }
      var i;
      for (i = 0; i < this._absoluteSources.length; ++i) {
        if (this._absoluteSources[i] == aSource) {
          return i;
        }
      }
      return -1;
    };
    BasicSourceMapConsumer.fromSourceMap = function SourceMapConsumer_fromSourceMap(aSourceMap, aSourceMapURL) {
      var smc = Object.create(BasicSourceMapConsumer.prototype);
      var names = smc._names = ArraySet.fromArray(
        aSourceMap._names.toArray(),
        true
      );
      var sources = smc._sources = ArraySet.fromArray(
        aSourceMap._sources.toArray(),
        true
      );
      smc.sourceRoot = aSourceMap._sourceRoot;
      smc.sourcesContent = readSourcesContent(
        aSourceMap._generateSourcesContent(smc._sources.toArray(), smc.sourceRoot)
      );
      smc.file = aSourceMap._file;
      smc.ignoreList = typeof aSourceMap._generateIgnoreList === "function" ? aSourceMap._generateIgnoreList(smc._sources.toArray()) : [];
      smc._sourceMapURL = aSourceMapURL;
      smc._absoluteSources = smc._sources.toArray().map(function(s) {
        return util.computeSourceURL(smc.sourceRoot, s, aSourceMapURL);
      });
      var generatedMappings = aSourceMap._mappings.toArray().slice();
      var destGeneratedMappings = smc.__generatedMappings = [];
      var destOriginalMappings = smc.__originalMappings = [];
      for (var i = 0, length = generatedMappings.length; i < length; i++) {
        var srcMapping = generatedMappings[i];
        var destMapping = new Mapping();
        destMapping.generatedLine = srcMapping.generatedLine;
        destMapping.generatedColumn = srcMapping.generatedColumn;
        if (srcMapping.source) {
          destMapping.source = sources.indexOf(srcMapping.source);
          destMapping.originalLine = srcMapping.originalLine;
          destMapping.originalColumn = srcMapping.originalColumn;
          if (srcMapping.name) {
            destMapping.name = names.indexOf(srcMapping.name);
          }
          destOriginalMappings.push(destMapping);
        }
        destGeneratedMappings.push(destMapping);
      }
      quickSort(smc.__originalMappings, util.compareByOriginalPositions);
      return smc;
    };
    BasicSourceMapConsumer.prototype._version = 3;
    Object.defineProperty(BasicSourceMapConsumer.prototype, "sources", {
      get: function() {
        return this._absoluteSources.slice();
      }
    });
    function readSourcesContent(aSourcesContent) {
      if (!Array.isArray(aSourcesContent)) {
        return aSourcesContent;
      }
      var copy = null;
      for (var i = 0; i < aSourcesContent.length; i++) {
        var content = aSourcesContent[i];
        if (content != null && typeof content !== "string") {
          if (copy === null) {
            copy = new Array(aSourcesContent.length);
            for (var j = 0; j < aSourcesContent.length; j++) {
              if (j in aSourcesContent) {
                copy[j] = aSourcesContent[j];
              }
            }
          }
          copy[i] = null;
        }
      }
      return copy === null ? aSourcesContent : copy;
    }
    function readIgnoreList(aSourceMap, aSourceCount) {
      var list2 = aSourceMap.ignoreList;
      if (list2 == null) {
        list2 = aSourceMap.x_google_ignoreList;
      }
      if (!Array.isArray(list2)) {
        return [];
      }
      var indices = list2.filter(function(index) {
        return isValidOffset(index) && index < aSourceCount;
      }).sort(function(a, b) {
        return a - b;
      });
      return indices.filter(function(index, i) {
        return i === 0 || index !== indices[i - 1];
      });
    }
    function Mapping() {
      this.generatedLine = 0;
      this.generatedColumn = 0;
      this.source = null;
      this.originalLine = null;
      this.originalColumn = null;
      this.name = null;
    }
    var compareGenerated = util.compareByGeneratedPositionsDeflatedNoLine;
    function sortGenerated(array, start) {
      let l = array.length;
      let n = array.length - start;
      if (n <= 1) {
        return;
      } else if (n == 2) {
        let a = array[start];
        let b = array[start + 1];
        if (compareGenerated(a, b) > 0) {
          array[start] = b;
          array[start + 1] = a;
        }
      } else if (n < 20) {
        for (let i = start; i < l; i++) {
          for (let j = i; j > start; j--) {
            let a = array[j - 1];
            let b = array[j];
            if (compareGenerated(a, b) <= 0) {
              break;
            }
            array[j - 1] = b;
            array[j] = a;
          }
        }
      } else {
        quickSort(array, compareGenerated, start);
      }
    }
    BasicSourceMapConsumer.prototype._parseMappings = function SourceMapConsumer_parseMappings(aStr, aSourceRoot) {
      var generatedLine = 1;
      var previousGeneratedColumn = 0;
      var previousOriginalLine = 0;
      var previousOriginalColumn = 0;
      var previousSource = 0;
      var previousName = 0;
      var length = aStr.length;
      var index = 0;
      var cachedSegments = {};
      var temp = {};
      var originalMappings = [];
      var generatedMappings = [];
      var mapping, str, segment, end, value;
      let subarrayStart = 0;
      while (index < length) {
        if (aStr.charAt(index) === ";") {
          generatedLine++;
          index++;
          previousGeneratedColumn = 0;
          sortGenerated(generatedMappings, subarrayStart);
          subarrayStart = generatedMappings.length;
        } else if (aStr.charAt(index) === ",") {
          index++;
        } else {
          mapping = new Mapping();
          mapping.generatedLine = generatedLine;
          for (end = index; end < length; end++) {
            if (this._charIsMappingSeparator(aStr, end)) {
              break;
            }
          }
          str = aStr.slice(index, end);
          segment = [];
          while (index < end) {
            base64VLQ.decode(aStr, index, temp);
            value = temp.value;
            index = temp.rest;
            segment.push(value);
          }
          if (segment.length === 2) {
            throw new Error("Found a source, but no line and column");
          }
          if (segment.length === 3) {
            throw new Error("Found a source and line, but no column");
          }
          mapping.generatedColumn = previousGeneratedColumn + segment[0];
          previousGeneratedColumn = mapping.generatedColumn;
          if (segment.length > 1) {
            mapping.source = previousSource + segment[1];
            previousSource += segment[1];
            mapping.originalLine = previousOriginalLine + segment[2];
            previousOriginalLine = mapping.originalLine;
            mapping.originalLine += 1;
            mapping.originalColumn = previousOriginalColumn + segment[3];
            previousOriginalColumn = mapping.originalColumn;
            if (previousOriginalLine < 0 || previousOriginalColumn < 0) {
              mapping.source = null;
              mapping.originalLine = null;
              mapping.originalColumn = null;
            }
            if (segment.length > 4) {
              mapping.name = previousName + segment[4];
              previousName += segment[4];
            }
          }
          if (mapping.generatedColumn < 0) {
            continue;
          }
          generatedMappings.push(mapping);
          if (typeof mapping.originalLine === "number") {
            let currentSource = mapping.source;
            while (originalMappings.length <= currentSource) {
              originalMappings.push(null);
            }
            if (originalMappings[currentSource] === null) {
              originalMappings[currentSource] = [];
            }
            originalMappings[currentSource].push(mapping);
          }
        }
      }
      sortGenerated(generatedMappings, subarrayStart);
      this.__generatedMappings = generatedMappings;
      var sourceBuckets = [];
      for (var i = 0; i < originalMappings.length; i++) {
        if (originalMappings[i] != null) {
          quickSort(originalMappings[i], util.compareByOriginalPositionsNoSource);
          sourceBuckets.push(originalMappings[i]);
        }
      }
      var sortedOriginalMappings = [];
      for (var b = 0; b < sourceBuckets.length; b += 4096) {
        sortedOriginalMappings = sortedOriginalMappings.concat(
          ...sourceBuckets.slice(b, b + 4096)
        );
      }
      this.__originalMappings = sortedOriginalMappings;
    };
    BasicSourceMapConsumer.prototype._findMapping = function SourceMapConsumer_findMapping(aNeedle, aMappings, aLineName, aColumnName, aComparator, aBias) {
      if (aNeedle[aLineName] <= 0) {
        throw new TypeError(
          "Line must be greater than or equal to 1, got " + aNeedle[aLineName]
        );
      }
      if (aNeedle[aColumnName] < 0) {
        throw new TypeError(
          "Column must be greater than or equal to 0, got " + aNeedle[aColumnName]
        );
      }
      return binarySearch.search(aNeedle, aMappings, aComparator, aBias);
    };
    BasicSourceMapConsumer.prototype.computeColumnSpans = function SourceMapConsumer_computeColumnSpans() {
      for (var index = 0; index < this._generatedMappings.length; ++index) {
        var mapping = this._generatedMappings[index];
        if (index + 1 < this._generatedMappings.length) {
          var nextMapping = this._generatedMappings[index + 1];
          if (mapping.generatedLine === nextMapping.generatedLine) {
            mapping.lastGeneratedColumn = nextMapping.generatedColumn - 1;
            continue;
          }
        }
        mapping.lastGeneratedColumn = Infinity;
      }
    };
    BasicSourceMapConsumer.prototype.originalPositionFor = function SourceMapConsumer_originalPositionFor(aArgs) {
      var needle = {
        generatedLine: util.getArg(aArgs, "line"),
        generatedColumn: util.getArg(aArgs, "column")
      };
      var index = this._findMapping(
        needle,
        this._generatedMappings,
        "generatedLine",
        "generatedColumn",
        util.compareByGeneratedPositionsDeflated,
        util.getArg(aArgs, "bias", SourceMapConsumer.GREATEST_LOWER_BOUND)
      );
      if (index >= 0) {
        var mapping = this._generatedMappings[index];
        if (mapping.generatedLine === needle.generatedLine) {
          var source = util.getArg(mapping, "source", null);
          if (source !== null) {
            source = this._sources.at(source);
            source = util.computeSourceURL(
              this.sourceRoot,
              source,
              this._sourceMapURL
            );
          }
          var name = util.getArg(mapping, "name", null);
          if (name !== null) {
            name = this._names.at(name);
          }
          return {
            source,
            line: util.getArg(mapping, "originalLine", null),
            column: util.getArg(mapping, "originalColumn", null),
            name
          };
        }
      }
      return {
        source: null,
        line: null,
        column: null,
        name: null
      };
    };
    BasicSourceMapConsumer.prototype.hasContentsOfAllSources = function BasicSourceMapConsumer_hasContentsOfAllSources() {
      if (!this.sourcesContent) {
        return false;
      }
      return this.sourcesContent.length >= this._sources.size() && !this.sourcesContent.some(function(sc) {
        return sc == null;
      });
    };
    BasicSourceMapConsumer.prototype.sourceContentFor = function SourceMapConsumer_sourceContentFor(aSource, nullOnMissing) {
      if (!this.sourcesContent) {
        return null;
      }
      var index = this._sourceContentIndex(aSource);
      if (index >= 0) {
        return this.sourcesContent[index];
      }
      if (nullOnMissing) {
        return null;
      } else {
        var relativeSource = aSource;
        if (this.sourceRoot != null) {
          relativeSource = util.relative(this.sourceRoot, relativeSource);
        }
        throw new Error('"' + relativeSource + '" is not in the SourceMap.');
      }
    };
    BasicSourceMapConsumer.prototype._sourceContentIndex = function(aSource) {
      var index = this._findSourceIndex(aSource);
      if (index >= 0) {
        return index;
      }
      var relativeSource = aSource;
      if (this.sourceRoot != null) {
        relativeSource = util.relative(this.sourceRoot, relativeSource);
      }
      var url;
      if (this.sourceRoot != null && (url = util.urlParse(this.sourceRoot))) {
        var fileUriAbsPath = relativeSource.replace(/^file:\/\//, "");
        if (url.scheme == "file" && this._sources.has(fileUriAbsPath)) {
          return this._sources.indexOf(fileUriAbsPath);
        }
        if ((!url.path || url.path == "/") && this._sources.has("/" + relativeSource)) {
          return this._sources.indexOf("/" + relativeSource);
        }
      }
      return -1;
    };
    BasicSourceMapConsumer.prototype.generatedPositionFor = function SourceMapConsumer_generatedPositionFor(aArgs) {
      var source = util.getArg(aArgs, "source");
      source = this._findSourceIndex(source);
      if (source < 0) {
        return {
          line: null,
          column: null,
          lastColumn: null
        };
      }
      var needle = {
        source,
        originalLine: util.getArg(aArgs, "line"),
        originalColumn: util.getArg(aArgs, "column")
      };
      var index = this._findMapping(
        needle,
        this._originalMappings,
        "originalLine",
        "originalColumn",
        util.compareByOriginalPositions,
        util.getArg(aArgs, "bias", SourceMapConsumer.GREATEST_LOWER_BOUND)
      );
      if (index >= 0) {
        var mapping = this._originalMappings[index];
        if (mapping.source === needle.source) {
          return {
            line: util.getArg(mapping, "generatedLine", null),
            column: util.getArg(mapping, "generatedColumn", null),
            lastColumn: util.getArg(mapping, "lastGeneratedColumn", null)
          };
        }
      }
      return {
        line: null,
        column: null,
        lastColumn: null
      };
    };
    exports3.BasicSourceMapConsumer = BasicSourceMapConsumer;
    function IndexedSourceMapConsumer(aSourceMap, aSourceMapURL) {
      var sourceMap = aSourceMap;
      if (typeof aSourceMap === "string") {
        sourceMap = util.parseSourceMapInput(aSourceMap);
      }
      var version = util.getArg(sourceMap, "version");
      var sections = util.getArg(sourceMap, "sections");
      var file = util.getArg(sourceMap, "file", void 0);
      if (version != this._version) {
        throw new Error("Unsupported version: " + version);
      }
      this._sources = new ArraySet();
      this._names = new ArraySet();
      var lastOffset = {
        line: -1,
        column: 0
      };
      var maxOffsetLine = 0;
      var ignoreList = [];
      var sourceCount = 0;
      this._sections = sections.map(function(s) {
        if (s.url && s.map == null) {
          throw new Error("Support for url field in sections not implemented.");
        }
        var offset = util.getArg(s, "offset");
        var offsetLine = util.getArg(offset, "line");
        var offsetColumn = util.getArg(offset, "column");
        if (!isValidOffset(offsetLine) || !isValidOffset(offsetColumn)) {
          throw new Error(
            "Section offset line and column must be non-negative integers."
          );
        }
        if (offsetLine > MAX_SECTION_OFFSET_LINE) {
          throw new Error(
            "Section offset line must not exceed " + MAX_SECTION_OFFSET_LINE + "."
          );
        }
        if (offsetLine < lastOffset.line || offsetLine === lastOffset.line && offsetColumn < lastOffset.column) {
          throw new Error("Section offsets must be ordered and non-overlapping.");
        }
        lastOffset = offset;
        var consumer = new SourceMapConsumer(util.getArg(s, "map"), aSourceMapURL);
        var totalOffsetLine = offsetLine + (consumer._maxOffsetLine || 0);
        if (totalOffsetLine > MAX_SECTION_OFFSET_LINE) {
          throw new Error(
            "Section offset line must not exceed " + MAX_SECTION_OFFSET_LINE + ", including offsets of nested sections."
          );
        }
        if (totalOffsetLine > maxOffsetLine) {
          maxOffsetLine = totalOffsetLine;
        }
        for (var i = 0; i < consumer.ignoreList.length; i++) {
          ignoreList.push(sourceCount + consumer.ignoreList[i]);
        }
        sourceCount += countSources(consumer);
        return {
          generatedOffset: {
            // The offset fields are 0-based, but we use 1-based indices when
            // encoding/decoding from VLQ.
            generatedLine: offsetLine + 1,
            generatedColumn: offsetColumn + 1
          },
          consumer
        };
      });
      this._maxOffsetLine = maxOffsetLine;
      this.ignoreList = ignoreList;
      this._sourceCount = sourceCount;
      if (file !== void 0) {
        this.file = typeof file === "string" ? file : null;
      }
    }
    function countSources(aConsumer) {
      return aConsumer instanceof IndexedSourceMapConsumer ? aConsumer._sourceCount : aConsumer._absoluteSources.length;
    }
    function isValidOffset(aValue) {
      return typeof aValue === "number" && aValue >= 0 && aValue <= 9007199254740991 && // Number.MAX_SAFE_INTEGER
      Math.floor(aValue) === aValue;
    }
    IndexedSourceMapConsumer.prototype = Object.create(SourceMapConsumer.prototype);
    IndexedSourceMapConsumer.prototype.constructor = SourceMapConsumer;
    IndexedSourceMapConsumer.prototype._version = 3;
    Object.defineProperty(IndexedSourceMapConsumer.prototype, "sources", {
      get: function() {
        var sources = [];
        for (var i = 0; i < this._sections.length; i++) {
          var sectionSources = this._sections[i].consumer.sources;
          for (var j = 0; j < sectionSources.length; j++) {
            sources.push(sectionSources[j]);
          }
        }
        return sources;
      }
    });
    IndexedSourceMapConsumer.prototype.originalPositionFor = function IndexedSourceMapConsumer_originalPositionFor(aArgs) {
      var needle = {
        generatedLine: util.getArg(aArgs, "line"),
        generatedColumn: util.getArg(aArgs, "column")
      };
      var sectionIndex = binarySearch.search(
        needle,
        this._sections,
        function(needle2, section2) {
          var cmp = needle2.generatedLine - section2.generatedOffset.generatedLine;
          if (cmp) {
            return cmp;
          }
          return needle2.generatedColumn - (section2.generatedOffset.generatedColumn - 1);
        }
      );
      var section = this._sections[sectionIndex];
      if (!section) {
        return {
          source: null,
          line: null,
          column: null,
          name: null
        };
      }
      return section.consumer.originalPositionFor({
        line: needle.generatedLine - (section.generatedOffset.generatedLine - 1),
        column: needle.generatedColumn - (section.generatedOffset.generatedLine === needle.generatedLine ? section.generatedOffset.generatedColumn - 1 : 0),
        bias: aArgs.bias
      });
    };
    IndexedSourceMapConsumer.prototype.hasContentsOfAllSources = function IndexedSourceMapConsumer_hasContentsOfAllSources() {
      return this._sections.every(function(s) {
        return s.consumer.hasContentsOfAllSources();
      });
    };
    IndexedSourceMapConsumer.prototype.sourceContentFor = function IndexedSourceMapConsumer_sourceContentFor(aSource, nullOnMissing) {
      var error = null;
      for (var i = 0; i < this._sections.length; i++) {
        var section = this._sections[i];
        var content;
        try {
          content = section.consumer.sourceContentFor(aSource, true);
        } catch (e) {
          if (error === null) {
            error = e;
          }
          continue;
        }
        if (content || content === "") {
          return content;
        }
      }
      if (error === null) {
        if (nullOnMissing || hasSource(this, aSource)) {
          return null;
        }
        throw new Error('"' + aSource + '" is not in the SourceMap.');
      }
      if (hasSource(this, aSource)) {
        return null;
      }
      throw error;
    };
    function hasSource(aConsumer, aSource) {
      if (aConsumer instanceof IndexedSourceMapConsumer) {
        return aConsumer._sections.some(function(section) {
          return hasSource(section.consumer, aSource);
        });
      }
      try {
        return aConsumer._sourceContentIndex(aSource) >= 0;
      } catch (e) {
        return false;
      }
    }
    IndexedSourceMapConsumer.prototype._findSourceIndex = function(aSource) {
      this._generatedMappings;
      for (var i = 0; i < this._sections.length; i++) {
        var consumer = this._sections[i].consumer;
        var index = consumer._findSourceIndex(aSource);
        if (index === -1) {
          continue;
        }
        var url = util.computeSourceURL(
          consumer.sourceRoot,
          consumer._sources.at(index),
          this._sourceMapURL
        );
        if (this._sources.has(url)) {
          return this._sources.indexOf(url);
        }
      }
      return -1;
    };
    IndexedSourceMapConsumer.prototype._findMapping = BasicSourceMapConsumer.prototype._findMapping;
    IndexedSourceMapConsumer.prototype.generatedPositionFor = BasicSourceMapConsumer.prototype.generatedPositionFor;
    IndexedSourceMapConsumer.prototype.computeColumnSpans = BasicSourceMapConsumer.prototype.computeColumnSpans;
    IndexedSourceMapConsumer.prototype._parseMappings = function IndexedSourceMapConsumer_parseMappings(aStr, aSourceRoot) {
      this.__generatedMappings = [];
      this.__originalMappings = [];
      for (var i = 0; i < this._sections.length; i++) {
        var section = this._sections[i];
        var sectionMappings = section.consumer._generatedMappings;
        var sectionNameCount = section.consumer._names.toArray().length;
        for (var j = 0; j < sectionMappings.length; j++) {
          var mapping = sectionMappings[j];
          var source = null;
          if (mapping.source !== null) {
            source = util.computeSourceURL(
              section.consumer.sourceRoot,
              section.consumer._sources.at(mapping.source),
              this._sourceMapURL
            );
            this._sources.add(source);
            source = this._sources.indexOf(source);
          }
          var name = null;
          if (mapping.name !== null && mapping.name >= 0 && mapping.name < sectionNameCount) {
            name = section.consumer._names.at(mapping.name);
            this._names.add(name);
            name = this._names.indexOf(name);
          }
          var adjustedMapping = {
            source,
            generatedLine: mapping.generatedLine + (section.generatedOffset.generatedLine - 1),
            generatedColumn: mapping.generatedColumn + (mapping.generatedLine === 1 ? section.generatedOffset.generatedColumn - 1 : 0),
            originalLine: mapping.originalLine,
            originalColumn: mapping.originalColumn,
            name
          };
          this.__generatedMappings.push(adjustedMapping);
          if (typeof adjustedMapping.originalLine === "number") {
            this.__originalMappings.push(adjustedMapping);
          }
        }
      }
      quickSort(
        this.__generatedMappings,
        util.compareByGeneratedPositionsDeflated
      );
      quickSort(this.__originalMappings, util.compareByOriginalPositions);
    };
    exports3.IndexedSourceMapConsumer = IndexedSourceMapConsumer;
  }
});

// node_modules/source-map-js/lib/source-node.js
var require_source_node = __commonJS({
  "node_modules/source-map-js/lib/source-node.js"(exports3) {
    var SourceMapGenerator = require_source_map_generator().SourceMapGenerator;
    var util = require_util();
    var REGEX_NEWLINE = /(\r?\n)/;
    var NEWLINE_CODE = 10;
    var isSourceNode = "$$$isSourceNode$$$";
    function SourceNode(aLine, aColumn, aSource, aChunks, aName) {
      this.children = [];
      this.sourceContents = {};
      this.line = aLine == null ? null : aLine;
      this.column = aColumn == null ? null : aColumn;
      this.source = aSource == null ? null : aSource;
      this.name = aName == null ? null : aName;
      this[isSourceNode] = true;
      if (aChunks != null) this.add(aChunks);
    }
    SourceNode.fromStringWithSourceMap = function SourceNode_fromStringWithSourceMap(aGeneratedCode, aSourceMapConsumer, aRelativePath) {
      var node = new SourceNode();
      var remainingLines = aGeneratedCode.split(REGEX_NEWLINE);
      var remainingLinesIndex = 0;
      var shiftNextLine = function() {
        var lineContents = getNextLine();
        var newLine = getNextLine() || "";
        return lineContents + newLine;
        function getNextLine() {
          return remainingLinesIndex < remainingLines.length ? remainingLines[remainingLinesIndex++] : void 0;
        }
      };
      var lastGeneratedLine = 1, lastGeneratedColumn = 0;
      var lastMapping = null;
      aSourceMapConsumer.eachMapping(function(mapping) {
        if (lastMapping !== null) {
          if (lastGeneratedLine < mapping.generatedLine) {
            addMappingWithCode(lastMapping, shiftNextLine());
            lastGeneratedLine++;
            lastGeneratedColumn = 0;
          } else {
            var nextLine = remainingLines[remainingLinesIndex] || "";
            var code = nextLine.substr(
              0,
              mapping.generatedColumn - lastGeneratedColumn
            );
            remainingLines[remainingLinesIndex] = nextLine.substr(
              mapping.generatedColumn - lastGeneratedColumn
            );
            lastGeneratedColumn = mapping.generatedColumn;
            addMappingWithCode(lastMapping, code);
            lastMapping = mapping;
            return;
          }
        }
        while (lastGeneratedLine < mapping.generatedLine) {
          if (remainingLinesIndex >= remainingLines.length) {
            lastGeneratedLine = mapping.generatedLine;
            break;
          }
          node.add(shiftNextLine());
          lastGeneratedLine++;
        }
        if (lastGeneratedColumn < mapping.generatedColumn) {
          var nextLine = remainingLines[remainingLinesIndex] || "";
          node.add(nextLine.substr(0, mapping.generatedColumn));
          remainingLines[remainingLinesIndex] = nextLine.substr(
            mapping.generatedColumn
          );
          lastGeneratedColumn = mapping.generatedColumn;
        }
        lastMapping = mapping;
      }, this);
      if (remainingLinesIndex < remainingLines.length) {
        if (lastMapping) {
          addMappingWithCode(lastMapping, shiftNextLine());
        }
        node.add(remainingLines.splice(remainingLinesIndex).join(""));
      }
      aSourceMapConsumer.sources.forEach(function(sourceFile) {
        var content = aSourceMapConsumer.sourceContentFor(sourceFile, true);
        if (content != null) {
          if (aRelativePath != null) {
            sourceFile = util.join(aRelativePath, sourceFile);
          }
          node.setSourceContent(sourceFile, content);
        }
      });
      return node;
      function addMappingWithCode(mapping, code) {
        if (mapping === null || mapping.source === void 0) {
          node.add(code);
        } else {
          var source = aRelativePath && mapping.source !== null ? util.join(aRelativePath, mapping.source) : mapping.source;
          node.add(
            new SourceNode(
              mapping.originalLine,
              mapping.originalColumn,
              source,
              code,
              mapping.name
            )
          );
        }
      }
    };
    SourceNode.prototype.add = function SourceNode_add(aChunk) {
      if (Array.isArray(aChunk)) {
        aChunk.forEach(function(chunk) {
          this.add(chunk);
        }, this);
      } else if (aChunk[isSourceNode] || typeof aChunk === "string") {
        if (aChunk) {
          this.children.push(aChunk);
        }
      } else {
        throw new TypeError(
          "Expected a SourceNode, string, or an array of SourceNodes and strings. Got " + aChunk
        );
      }
      return this;
    };
    SourceNode.prototype.prepend = function SourceNode_prepend(aChunk) {
      if (Array.isArray(aChunk)) {
        for (var i = aChunk.length - 1; i >= 0; i--) {
          this.prepend(aChunk[i]);
        }
      } else if (aChunk[isSourceNode] || typeof aChunk === "string") {
        this.children.unshift(aChunk);
      } else {
        throw new TypeError(
          "Expected a SourceNode, string, or an array of SourceNodes and strings. Got " + aChunk
        );
      }
      return this;
    };
    SourceNode.prototype.walk = function SourceNode_walk(aFn) {
      var chunk;
      for (var i = 0, len = this.children.length; i < len; i++) {
        chunk = this.children[i];
        if (chunk[isSourceNode]) {
          chunk.walk(aFn);
        } else {
          if (chunk !== "") {
            aFn(chunk, {
              source: this.source,
              line: this.line,
              column: this.column,
              name: this.name
            });
          }
        }
      }
    };
    SourceNode.prototype.join = function SourceNode_join(aSep) {
      var newChildren;
      var i;
      var len = this.children.length;
      if (len > 0) {
        newChildren = [];
        for (i = 0; i < len - 1; i++) {
          newChildren.push(this.children[i]);
          newChildren.push(aSep);
        }
        newChildren.push(this.children[i]);
        this.children = newChildren;
      }
      return this;
    };
    SourceNode.prototype.replaceRight = function SourceNode_replaceRight(aPattern, aReplacement) {
      var lastChild = this.children[this.children.length - 1];
      if (lastChild && lastChild[isSourceNode]) {
        lastChild.replaceRight(aPattern, aReplacement);
      } else if (typeof lastChild === "string") {
        this.children[this.children.length - 1] = lastChild.replace(
          aPattern,
          aReplacement
        );
      } else {
        this.children.push("".replace(aPattern, aReplacement));
      }
      return this;
    };
    SourceNode.prototype.setSourceContent = function SourceNode_setSourceContent(aSourceFile, aSourceContent) {
      this.sourceContents[util.toSetString(aSourceFile)] = aSourceContent;
    };
    SourceNode.prototype.walkSourceContents = function SourceNode_walkSourceContents(aFn) {
      for (var i = 0, len = this.children.length; i < len; i++) {
        if (this.children[i][isSourceNode]) {
          this.children[i].walkSourceContents(aFn);
        }
      }
      var sources = Object.keys(this.sourceContents);
      for (var i = 0, len = sources.length; i < len; i++) {
        aFn(util.fromSetString(sources[i]), this.sourceContents[sources[i]]);
      }
    };
    SourceNode.prototype.toString = function SourceNode_toString() {
      var str = "";
      this.walk(function(chunk) {
        str += chunk;
      });
      return str;
    };
    SourceNode.prototype.toStringWithSourceMap = function SourceNode_toStringWithSourceMap(aArgs) {
      var generated = {
        code: "",
        line: 1,
        column: 0
      };
      var map = new SourceMapGenerator(aArgs);
      var sourceMappingActive = false;
      var lastOriginalSource = null;
      var lastOriginalLine = null;
      var lastOriginalColumn = null;
      var lastOriginalName = null;
      this.walk(function(chunk, original) {
        generated.code += chunk;
        if (original.source !== null && original.line !== null && original.column !== null) {
          if (lastOriginalSource !== original.source || lastOriginalLine !== original.line || lastOriginalColumn !== original.column || lastOriginalName !== original.name) {
            map.addMapping({
              source: original.source,
              original: {
                line: original.line,
                column: original.column
              },
              generated: {
                line: generated.line,
                column: generated.column
              },
              name: original.name
            });
          }
          lastOriginalSource = original.source;
          lastOriginalLine = original.line;
          lastOriginalColumn = original.column;
          lastOriginalName = original.name;
          sourceMappingActive = true;
        } else if (sourceMappingActive) {
          map.addMapping({
            generated: {
              line: generated.line,
              column: generated.column
            }
          });
          lastOriginalSource = null;
          sourceMappingActive = false;
        }
        for (var idx = 0, length = chunk.length; idx < length; idx++) {
          if (chunk.charCodeAt(idx) === NEWLINE_CODE) {
            generated.line++;
            generated.column = 0;
            if (idx + 1 === length) {
              lastOriginalSource = null;
              sourceMappingActive = false;
            } else if (sourceMappingActive) {
              map.addMapping({
                source: original.source,
                original: {
                  line: original.line,
                  column: original.column
                },
                generated: {
                  line: generated.line,
                  column: generated.column
                },
                name: original.name
              });
            }
          } else {
            generated.column++;
          }
        }
      });
      this.walkSourceContents(function(sourceFile, sourceContent) {
        map.setSourceContent(sourceFile, sourceContent);
      });
      return { code: generated.code, map };
    };
    exports3.SourceNode = SourceNode;
  }
});

// node_modules/source-map-js/source-map.js
var require_source_map = __commonJS({
  "node_modules/source-map-js/source-map.js"(exports3) {
    exports3.SourceMapGenerator = require_source_map_generator().SourceMapGenerator;
    exports3.SourceMapConsumer = require_source_map_consumer().SourceMapConsumer;
    exports3.SourceNode = require_source_node().SourceNode;
  }
});

// node_modules/postcss/lib/previous-map.js
var require_previous_map = __commonJS({
  "node_modules/postcss/lib/previous-map.js"(exports3, module2) {
    "use strict";
    var { existsSync: existsSync5, readFileSync: readFileSync9, realpathSync: realpathSync4 } = require("fs");
    var { dirname: dirname9, isAbsolute: isAbsolute2, join: join8, relative: relative6, sep: sep8 } = require("path");
    var { SourceMapConsumer, SourceMapGenerator } = require_source_map();
    function realPath(path) {
      try {
        return realpathSync4(path);
      } catch {
        return path;
      }
    }
    function fromBase64(str) {
      if (Buffer) {
        return Buffer.from(str, "base64").toString();
      } else {
        return window.atob(str);
      }
    }
    var PreviousMap = class {
      constructor(css, opts) {
        if (opts.map === false) return;
        if (opts.unsafeMap) this.unsafeMap = true;
        this.loadAnnotation(css);
        this.inline = this.startWith(this.annotation, "data:");
        let prev = opts.map ? opts.map.prev : void 0;
        let text2 = this.loadMap(opts.from, prev);
        if (!this.mapFile && opts.from) {
          this.mapFile = opts.from;
        }
        if (this.mapFile) this.root = dirname9(this.mapFile);
        if (text2) this.text = text2;
      }
      consumer() {
        if (!this.consumerCache) {
          this.consumerCache = new SourceMapConsumer(this.json || this.text);
        }
        return this.consumerCache;
      }
      decodeInline(text2) {
        let baseCharsetUri = /^data:application\/json;charset=utf-?8;base64,/;
        let baseUri = /^data:application\/json;base64,/;
        let charsetUri = /^data:application\/json;charset=utf-?8,/;
        let uri = /^data:application\/json,/;
        let uriMatch = text2.match(charsetUri) || text2.match(uri);
        if (uriMatch) {
          return decodeURIComponent(text2.substr(uriMatch[0].length));
        }
        let baseUriMatch = text2.match(baseCharsetUri) || text2.match(baseUri);
        if (baseUriMatch) {
          return fromBase64(text2.substr(baseUriMatch[0].length));
        }
        let encoding = text2.slice("data:application/json;".length);
        encoding = encoding.slice(0, encoding.indexOf(","));
        throw new Error("Unsupported source map encoding " + encoding);
      }
      getAnnotationURL(sourceMapString) {
        return sourceMapString.replace(/^\/\*\s*# sourceMappingURL=/, "").trim();
      }
      isMap(map) {
        if (typeof map !== "object") return false;
        return typeof map.mappings === "string" || typeof map._mappings === "string" || Array.isArray(map.sections);
      }
      loadAnnotation(css) {
        let comments = css.match(/\/\*\s*# sourceMappingURL=/g);
        if (!comments) return;
        let start = css.lastIndexOf(comments.pop());
        let end = css.indexOf("*/", start);
        if (start > -1 && end > -1) {
          this.annotation = this.getAnnotationURL(css.substring(start, end));
        }
      }
      loadFile(path, cssFile, trusted) {
        if (!trusted && !this.unsafeMap) {
          if (!/\.map$/i.test(path)) return void 0;
          if (!cssFile) return void 0;
          let rel = relative6(realPath(dirname9(cssFile)), realPath(path));
          if (rel === ".." || rel.startsWith(".." + sep8) || isAbsolute2(rel)) {
            return void 0;
          }
        }
        this.root = dirname9(path);
        if (existsSync5(path)) {
          this.mapFile = path;
          return readFileSync9(path, "utf-8").toString().trim();
        }
      }
      loadMap(file, prev) {
        if (prev === false) return false;
        if (prev) {
          if (typeof prev === "string") {
            return prev;
          } else if (typeof prev === "function") {
            let prevPath = prev(file);
            if (prevPath) {
              let map = this.loadFile(prevPath, file, true);
              if (!map) {
                throw new Error(
                  "Unable to load previous source map: " + prevPath.toString()
                );
              }
              return map;
            }
          } else if (prev instanceof SourceMapConsumer) {
            return SourceMapGenerator.fromSourceMap(prev).toString();
          } else if (prev instanceof SourceMapGenerator) {
            return prev.toString();
          } else if (this.isMap(prev)) {
            return JSON.stringify(prev);
          } else {
            throw new Error(
              "Unsupported previous source map format: " + prev.toString()
            );
          }
        } else if (this.inline) {
          return this.decodeInline(this.annotation);
        } else if (this.annotation) {
          let map = this.annotation;
          if (file) map = join8(dirname9(file), map);
          let unknown2 = this.loadFile(map, file, false);
          if (unknown2) {
            try {
              this.json = JSON.parse(unknown2.replace(/^\)]}'[^\n]*\n/, ""));
            } catch {
              return void 0;
            }
          }
          return unknown2;
        }
      }
      startWith(string, start) {
        if (!string) return false;
        return string.substr(0, start.length) === start;
      }
      withContent() {
        return !!(this.consumer().sourcesContent && this.consumer().sourcesContent.length > 0);
      }
    };
    module2.exports = PreviousMap;
    PreviousMap.default = PreviousMap;
  }
});

// node_modules/postcss/lib/input.js
var require_input = __commonJS({
  "node_modules/postcss/lib/input.js"(exports3, module2) {
    "use strict";
    var { nanoid } = require_non_secure();
    var { isAbsolute: isAbsolute2, resolve: resolve11 } = require("path");
    var { SourceMapConsumer, SourceMapGenerator } = require_source_map();
    var { fileURLToPath, pathToFileURL } = require("url");
    var CssSyntaxError2 = require_css_syntax_error();
    var PreviousMap = require_previous_map();
    var terminalHighlight = require_terminal_highlight();
    var lineToIndexCache = /* @__PURE__ */ Symbol("lineToIndexCache");
    var sourceMapAvailable = Boolean(SourceMapConsumer && SourceMapGenerator);
    var pathAvailable = Boolean(resolve11 && isAbsolute2);
    function getLineToIndex(input2) {
      if (input2[lineToIndexCache]) return input2[lineToIndexCache];
      let lines = input2.css.split("\n");
      let lineToIndex = new Array(lines.length);
      let prevIndex = 0;
      for (let i = 0, l = lines.length; i < l; i++) {
        lineToIndex[i] = prevIndex;
        prevIndex += lines[i].length + 1;
      }
      input2[lineToIndexCache] = lineToIndex;
      return lineToIndex;
    }
    var Input2 = class {
      get from() {
        return this.file || this.id;
      }
      constructor(css, opts = {}) {
        if (css === null || typeof css === "undefined" || typeof css === "object" && !css.toString) {
          throw new Error(`PostCSS received ${css} instead of CSS string`);
        }
        this.css = css.toString();
        if (this.css[0] === "\uFEFF" || this.css[0] === "￾") {
          this.hasBOM = true;
          this.css = this.css.slice(1);
        } else {
          this.hasBOM = false;
        }
        this.document = this.css;
        if (opts.document) this.document = opts.document.toString();
        if (opts.from) {
          if (!pathAvailable || /^\w+:\/\//.test(opts.from) || isAbsolute2(opts.from)) {
            this.file = opts.from;
          } else {
            this.file = resolve11(opts.from);
          }
        }
        if (pathAvailable && sourceMapAvailable) {
          let map = new PreviousMap(this.css, opts);
          if (map.text) {
            this.map = map;
            let file = map.consumer().file;
            if (!this.file && file) this.file = this.mapResolve(file);
          }
        }
        if (!this.file) {
          this.id = "<input css " + nanoid(6) + ">";
        }
        if (this.map) this.map.file = this.from;
      }
      error(message, line, column, opts = {}) {
        let endColumn, endLine, endOffset, offset, result;
        if (line && typeof line === "object") {
          let start = line;
          let end = column;
          if (typeof start.offset === "number") {
            offset = start.offset;
            let pos = this.fromOffset(offset);
            line = pos.line;
            column = pos.col;
          } else {
            line = start.line;
            column = start.column;
            offset = this.fromLineAndColumn(line, column);
          }
          if (typeof end.offset === "number") {
            endOffset = end.offset;
            let pos = this.fromOffset(endOffset);
            endLine = pos.line;
            endColumn = pos.col;
          } else {
            endLine = end.line;
            endColumn = end.column;
            endOffset = this.fromLineAndColumn(end.line, end.column);
          }
        } else if (!column) {
          offset = line;
          let pos = this.fromOffset(offset);
          line = pos.line;
          column = pos.col;
        } else {
          offset = this.fromLineAndColumn(line, column);
        }
        let origin = this.origin(line, column, endLine, endColumn);
        if (origin) {
          result = new CssSyntaxError2(
            message,
            origin.endLine === void 0 ? origin.line : { column: origin.column, line: origin.line },
            origin.endLine === void 0 ? origin.column : { column: origin.endColumn, line: origin.endLine },
            origin.source,
            origin.file,
            opts.plugin
          );
        } else {
          result = new CssSyntaxError2(
            message,
            endLine === void 0 ? line : { column, line },
            endLine === void 0 ? column : { column: endColumn, line: endLine },
            this.css,
            this.file,
            opts.plugin
          );
        }
        result.input = {
          column,
          endColumn,
          endLine,
          endOffset,
          line,
          offset,
          source: this.css
        };
        if (this.file) {
          if (pathToFileURL) {
            result.input.url = pathToFileURL(this.file).toString();
          }
          result.input.file = this.file;
        }
        return result;
      }
      fromLineAndColumn(line, column) {
        let lineToIndex = getLineToIndex(this);
        let index = lineToIndex[line - 1];
        return index + column - 1;
      }
      fromOffset(offset) {
        let lineToIndex = getLineToIndex(this);
        let lastLine = lineToIndex[lineToIndex.length - 1];
        let min = 0;
        if (offset >= lastLine) {
          min = lineToIndex.length - 1;
        } else {
          let max = lineToIndex.length - 2;
          let mid;
          while (min < max) {
            mid = min + (max - min >> 1);
            if (offset < lineToIndex[mid]) {
              max = mid - 1;
            } else if (offset >= lineToIndex[mid + 1]) {
              min = mid + 1;
            } else {
              min = mid;
              break;
            }
          }
        }
        return {
          col: offset - lineToIndex[min] + 1,
          line: min + 1
        };
      }
      mapResolve(file) {
        if (/^\w+:\/\//.test(file)) {
          return file;
        }
        return resolve11(this.map.consumer().sourceRoot || this.map.root || ".", file);
      }
      origin(line, column, endLine, endColumn) {
        if (!this.map) return false;
        let consumer = this.map.consumer();
        let from = consumer.originalPositionFor({ column: column - 1, line });
        if (!from.source) return false;
        let to;
        if (typeof endLine === "number") {
          let toPosition = consumer.originalPositionFor({
            column: endColumn - 1,
            line: endLine
          });
          if (toPosition.source) to = toPosition;
        }
        let fromUrl;
        if (isAbsolute2(from.source)) {
          fromUrl = pathToFileURL(from.source);
        } else {
          fromUrl = new URL(
            from.source,
            pathToFileURL(this.map.mapFile || resolve11(".") + "/")
          );
        }
        let result = {
          column: from.column + 1,
          endColumn: to && to.column + 1,
          endLine: to && to.line,
          line: from.line,
          url: fromUrl.toString()
        };
        if (fromUrl.protocol === "file:") {
          if (fileURLToPath) {
            result.file = fileURLToPath(fromUrl);
          } else {
            throw new Error(`file: protocol is not available in this PostCSS build`);
          }
        }
        let source = consumer.sourceContentFor(from.source);
        if (source) result.source = source;
        return result;
      }
      toJSON() {
        let json = {};
        for (let name of ["hasBOM", "css", "file", "id"]) {
          if (this[name] != null) {
            json[name] = this[name];
          }
        }
        if (this.map) {
          json.map = { ...this.map };
          if (json.map.consumerCache) {
            json.map.consumerCache = void 0;
          }
        }
        return json;
      }
    };
    module2.exports = Input2;
    Input2.default = Input2;
    if (terminalHighlight && terminalHighlight.registerInput) {
      terminalHighlight.registerInput(Input2);
    }
  }
});

// node_modules/postcss/lib/root.js
var require_root = __commonJS({
  "node_modules/postcss/lib/root.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var LazyResult;
    var Processor2;
    var Root2 = class extends Container2 {
      constructor(defaults) {
        super(defaults);
        this.type = "root";
        if (!this.nodes) this.nodes = [];
      }
      normalize(child, sample, type) {
        let keepBefore = /* @__PURE__ */ new Set();
        for (let node of Array.isArray(child) ? child : [child]) {
          if (node && typeof node === "object" && !node.parent && node.raws && typeof node.raws.before !== "undefined") {
            keepBefore.add(node.raws);
          }
        }
        let nodes = super.normalize(child);
        if (sample) {
          if (type === "prepend") {
            if (this.nodes.length > 1) {
              sample.raws.before = this.nodes[1].raws.before;
            } else {
              delete sample.raws.before;
            }
          } else if (this.first !== sample) {
            for (let node of nodes) {
              if (!keepBefore.has(node.raws)) {
                node.raws.before = sample.raws.before;
              }
            }
          }
        }
        return nodes;
      }
      removeChild(child, ignore) {
        let index = this.index(child);
        if (!ignore && index === 0 && this.nodes.length > 1) {
          this.nodes[1].raws.before = this.nodes[index].raws.before;
        }
        return super.removeChild(child);
      }
      toResult(opts = {}) {
        let lazy = new LazyResult(new Processor2(), this, opts);
        return lazy.stringify();
      }
    };
    Root2.registerLazyResult = (dependant) => {
      LazyResult = dependant;
    };
    Root2.registerProcessor = (dependant) => {
      Processor2 = dependant;
    };
    module2.exports = Root2;
    Root2.default = Root2;
    Container2.registerRoot(Root2);
  }
});

// node_modules/postcss/lib/list.js
var require_list = __commonJS({
  "node_modules/postcss/lib/list.js"(exports3, module2) {
    "use strict";
    var list2 = {
      comma(string) {
        return list2.split(string, [","], true);
      },
      space(string) {
        let spaces = [" ", "\n", "	"];
        return list2.split(string, spaces);
      },
      split(string, separators, last) {
        if (typeof string !== "string") return [];
        let array = [];
        let current = "";
        let split2 = false;
        let func = 0;
        let inQuote = false;
        let prevQuote = "";
        let escape2 = false;
        let inComment = false;
        for (let i = 0; i < string.length; i++) {
          let letter = string[i];
          if (inComment) {
            current += letter;
            if (letter === "*" && string[i + 1] === "/") {
              current += "/";
              i += 1;
              inComment = false;
            }
            continue;
          }
          if (escape2) {
            escape2 = false;
          } else if (letter === "\\") {
            escape2 = true;
          } else if (inQuote) {
            if (letter === prevQuote) {
              inQuote = false;
            }
          } else if (letter === '"' || letter === "'") {
            inQuote = true;
            prevQuote = letter;
          } else if (letter === "/" && string[i + 1] === "*") {
            current += "/*";
            i += 1;
            inComment = true;
            continue;
          } else if (letter === "(") {
            func += 1;
          } else if (letter === ")") {
            if (func > 0) func -= 1;
          } else if (func === 0) {
            if (separators.includes(letter)) split2 = true;
          }
          if (split2) {
            let value2 = current.trim();
            if (last || value2 !== "") array.push(value2);
            current = "";
            split2 = false;
          } else {
            current += letter;
          }
        }
        let value = current.trim();
        if (last || value !== "") array.push(value);
        return array;
      }
    };
    module2.exports = list2;
    list2.default = list2;
  }
});

// node_modules/postcss/lib/rule.js
var require_rule = __commonJS({
  "node_modules/postcss/lib/rule.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var list2 = require_list();
    var Rule2 = class extends Container2 {
      get selectors() {
        return list2.comma(this.selector);
      }
      set selectors(values) {
        let match = this.selector ? this.selector.match(/,\s*/) : null;
        let sep8 = match ? match[0] : "," + this.raw("between", "beforeOpen");
        this.selector = values.join(sep8);
      }
      constructor(defaults) {
        super(defaults);
        this.type = "rule";
        if (!this.nodes) this.nodes = [];
      }
    };
    module2.exports = Rule2;
    Rule2.default = Rule2;
    Container2.registerRule(Rule2);
  }
});

// node_modules/postcss/lib/fromJSON.js
var require_fromJSON = __commonJS({
  "node_modules/postcss/lib/fromJSON.js"(exports3, module2) {
    "use strict";
    var AtRule2 = require_at_rule();
    var Comment2 = require_comment();
    var Declaration2 = require_declaration();
    var Input2 = require_input();
    var PreviousMap = require_previous_map();
    var Root2 = require_root();
    var Rule2 = require_rule();
    function hydrateInputs(json, inputs) {
      if (!json.inputs) return inputs;
      return json.inputs.map((input2) => {
        let inputHydrated = { ...input2, __proto__: Input2.prototype };
        if (inputHydrated.map) {
          inputHydrated.map = {
            ...inputHydrated.map,
            __proto__: PreviousMap.prototype
          };
        }
        return inputHydrated;
      });
    }
    function constructNode(json, inputs, children) {
      let defaults = { ...json };
      delete defaults.inputs;
      delete defaults.nodes;
      if (defaults.source) {
        let { inputId, ...source } = defaults.source;
        defaults.source = source;
        if (inputId != null) {
          defaults.source.input = inputs[inputId];
        }
      }
      let node;
      if (defaults.type === "root") {
        node = new Root2(defaults);
      } else if (defaults.type === "decl") {
        node = new Declaration2(defaults);
      } else if (defaults.type === "rule") {
        node = new Rule2(defaults);
      } else if (defaults.type === "comment") {
        node = new Comment2(defaults);
      } else if (defaults.type === "atrule") {
        node = new AtRule2(defaults);
      } else {
        throw new Error("Unknown node type: " + json.type);
      }
      if (children) {
        node.nodes = children;
        for (let child of children) child.parent = node;
      }
      return node;
    }
    function fromJSON2(json, inputs) {
      if (Array.isArray(json)) return json.map((n) => fromJSON2(n));
      let result;
      let stack = [
        { childIndex: 0, children: [], inputs: hydrateInputs(json, inputs), json }
      ];
      while (stack.length > 0) {
        let frame = stack[stack.length - 1];
        let jsonNodes = frame.json.nodes;
        if (jsonNodes && frame.childIndex < jsonNodes.length) {
          let childJson = jsonNodes[frame.childIndex];
          frame.childIndex += 1;
          stack.push({
            childIndex: 0,
            children: [],
            inputs: hydrateInputs(childJson, frame.inputs),
            json: childJson
          });
          continue;
        }
        stack.pop();
        let node = constructNode(
          frame.json,
          frame.inputs,
          jsonNodes ? frame.children : void 0
        );
        if (stack.length > 0) {
          stack[stack.length - 1].children.push(node);
        } else {
          result = node;
        }
      }
      return result;
    }
    module2.exports = fromJSON2;
    fromJSON2.default = fromJSON2;
  }
});

// node_modules/postcss/lib/map-generator.js
var require_map_generator = __commonJS({
  "node_modules/postcss/lib/map-generator.js"(exports3, module2) {
    "use strict";
    var { dirname: dirname9, relative: relative6, resolve: resolve11, sep: sep8 } = require("path");
    var { SourceMapConsumer, SourceMapGenerator } = require_source_map();
    var { pathToFileURL } = require("url");
    var Input2 = require_input();
    var sourceMapAvailable = Boolean(SourceMapConsumer && SourceMapGenerator);
    var pathAvailable = Boolean(dirname9 && resolve11 && relative6 && sep8);
    var MapGenerator = class {
      constructor(stringify2, root2, opts, cssString) {
        this.stringify = stringify2;
        this.mapOpts = opts.map || {};
        this.root = root2;
        this.opts = opts;
        this.css = cssString;
        this.originalCSS = cssString;
        this.usesFileUrls = !this.mapOpts.from && this.mapOpts.absolute;
        this.memoizedFileURLs = /* @__PURE__ */ new Map();
        this.memoizedPaths = /* @__PURE__ */ new Map();
        this.memoizedURLs = /* @__PURE__ */ new Map();
      }
      addAnnotation() {
        let content;
        if (this.isInline()) {
          content = "data:application/json;base64," + this.toBase64(this.map.toString());
        } else if (typeof this.mapOpts.annotation === "string") {
          content = this.mapOpts.annotation;
        } else if (typeof this.mapOpts.annotation === "function") {
          content = this.mapOpts.annotation(this.opts.to, this.root);
        } else {
          content = this.outputFile() + ".map";
        }
        let eol = "\n";
        if (this.css.includes("\r\n")) eol = "\r\n";
        this.css += eol + "/*# sourceMappingURL=" + content + " */";
      }
      applyPrevMaps() {
        for (let prev of this.previous()) {
          let from = this.toUrl(this.path(prev.file));
          let root2 = prev.root || dirname9(prev.file);
          let map;
          if (this.mapOpts.sourcesContent === false) {
            map = new SourceMapConsumer(prev.text);
            if (map.sourcesContent) {
              map.sourcesContent = null;
            }
          } else {
            map = prev.consumer();
          }
          this.map.applySourceMap(map, from, this.toUrl(this.path(root2)));
        }
      }
      clearAnnotation() {
        if (this.mapOpts.annotation === false) return;
        if (this.root) {
          let node;
          for (let i = this.root.nodes.length - 1; i >= 0; i--) {
            node = this.root.nodes[i];
            if (node.type !== "comment") continue;
            if (node.text.startsWith("# sourceMappingURL=")) {
              this.root.removeChild(i);
            }
          }
        } else if (this.css) {
          let annotation2 = "/*# sourceMappingURL=";
          let css = "";
          let cursor = 0;
          let startIndex;
          while ((startIndex = this.css.indexOf(annotation2, cursor)) !== -1) {
            let endIndex = this.css.indexOf("*/", startIndex + annotation2.length);
            if (endIndex === -1) break;
            if (endIndex + 2 === this.css.length || /[\t\n\f\r ]/.test(this.css[endIndex + 2])) {
              while (startIndex > cursor && (this.css[startIndex - 1] === "\n" || this.css[startIndex - 1] === "\r")) {
                startIndex--;
              }
            }
            css += this.css.slice(cursor, startIndex);
            cursor = endIndex + 2;
          }
          if (cursor > 0) this.css = css + this.css.slice(cursor);
        }
      }
      generate() {
        this.clearAnnotation();
        if (pathAvailable && sourceMapAvailable && this.isMap()) {
          return this.generateMap();
        } else {
          let result = "";
          this.stringify(this.root, (i) => {
            result += i;
          });
          return [result];
        }
      }
      generateMap() {
        if (this.root) {
          this.generateString();
        } else if (this.previous().length === 1) {
          let prev = this.previous()[0].consumer();
          prev.file = this.outputFile();
          this.map = SourceMapGenerator.fromSourceMap(prev, {
            ignoreInvalidMapping: true
          });
        } else {
          this.map = new SourceMapGenerator({
            file: this.outputFile(),
            ignoreInvalidMapping: true
          });
          this.map.addMapping({
            generated: { column: 0, line: 1 },
            original: { column: 0, line: 1 },
            source: this.opts.from ? this.toUrl(this.path(this.opts.from)) : "<no source>"
          });
        }
        if (this.isSourcesContent()) this.setSourcesContent();
        if (this.root && this.previous().length > 0) this.applyPrevMaps();
        if (this.isAnnotation()) this.addAnnotation();
        if (this.isInline()) {
          return [this.css];
        } else {
          return [this.css, this.map];
        }
      }
      generateString() {
        this.css = "";
        this.map = new SourceMapGenerator({
          file: this.outputFile(),
          ignoreInvalidMapping: true
        });
        let line = 1;
        let column = 1;
        let noSource = "<no source>";
        let mapping = {
          generated: { column: 0, line: 0 },
          original: { column: 0, line: 0 },
          source: ""
        };
        let last, lines;
        this.stringify(this.root, (str, node, type) => {
          this.css += str;
          if (node && type !== "end") {
            mapping.generated.line = line;
            mapping.generated.column = column - 1;
            if (node.source && node.source.start) {
              mapping.source = this.sourcePath(node);
              mapping.original.line = node.source.start.line;
              mapping.original.column = node.source.start.column - 1;
              this.map.addMapping(mapping);
            } else {
              mapping.source = noSource;
              mapping.original.line = 1;
              mapping.original.column = 0;
              this.map.addMapping(mapping);
            }
          }
          lines = str.match(/\n/g);
          if (lines) {
            line += lines.length;
            last = str.lastIndexOf("\n");
            column = str.length - last;
          } else {
            column += str.length;
          }
          if (node && type !== "start") {
            let p = node.parent || { raws: {} };
            let childless = node.type === "decl" || node.type === "atrule" && !node.nodes;
            if (!childless || node !== p.last || p.raws.semicolon) {
              if (node.source && node.source.end) {
                mapping.source = this.sourcePath(node);
                mapping.original.line = node.source.end.line;
                mapping.original.column = node.source.end.column - 1;
                mapping.generated.line = line;
                mapping.generated.column = column - 2;
                this.map.addMapping(mapping);
              } else {
                mapping.source = noSource;
                mapping.original.line = 1;
                mapping.original.column = 0;
                mapping.generated.line = line;
                mapping.generated.column = column - 1;
                this.map.addMapping(mapping);
              }
            }
          }
        });
      }
      isAnnotation() {
        if (this.isInline()) {
          return true;
        }
        if (typeof this.mapOpts.annotation !== "undefined") {
          return this.mapOpts.annotation;
        }
        if (this.previous().length) {
          return this.previous().some((i) => i.annotation);
        }
        return true;
      }
      isInline() {
        if (typeof this.mapOpts.inline !== "undefined") {
          return this.mapOpts.inline;
        }
        let annotation2 = this.mapOpts.annotation;
        if (typeof annotation2 !== "undefined" && annotation2 !== true) {
          return false;
        }
        if (this.previous().length) {
          return this.previous().some((i) => i.inline);
        }
        return true;
      }
      isMap() {
        if (typeof this.opts.map !== "undefined") {
          return !!this.opts.map;
        }
        return this.previous().length > 0;
      }
      isSourcesContent() {
        if (typeof this.mapOpts.sourcesContent !== "undefined") {
          return this.mapOpts.sourcesContent;
        }
        if (this.previous().length) {
          return this.previous().some((i) => i.withContent());
        }
        return true;
      }
      outputFile() {
        if (this.opts.to) {
          return this.path(this.opts.to);
        } else if (this.opts.from) {
          return this.path(this.opts.from);
        } else {
          return "to.css";
        }
      }
      path(file) {
        if (this.mapOpts.absolute) return file;
        if (file.charCodeAt(0) === 60) return file;
        if (/^\w+:\/\//.test(file)) return file;
        let cached = this.memoizedPaths.get(file);
        if (cached) return cached;
        let from = this.opts.to ? dirname9(this.opts.to) : ".";
        if (typeof this.mapOpts.annotation === "string") {
          from = dirname9(resolve11(from, this.mapOpts.annotation));
        }
        let path = relative6(from, file);
        this.memoizedPaths.set(file, path);
        return path;
      }
      previous() {
        if (!this.previousMaps) {
          this.previousMaps = [];
          if (this.root) {
            this.root.walk((node) => {
              if (node.source && node.source.input.map) {
                let map = node.source.input.map;
                if (!this.previousMaps.includes(map)) {
                  this.previousMaps.push(map);
                }
              }
            });
          } else {
            let input2 = new Input2(this.originalCSS, this.opts);
            if (input2.map) this.previousMaps.push(input2.map);
          }
        }
        return this.previousMaps;
      }
      setSourcesContent() {
        let already = {};
        if (this.root) {
          this.root.walk((node) => {
            if (node.source) {
              let from = node.source.input.from;
              if (from && !already[from]) {
                already[from] = true;
                let fromUrl = this.usesFileUrls ? this.toFileUrl(from) : this.toUrl(this.path(from));
                this.map.setSourceContent(fromUrl, node.source.input.css);
              }
            }
          });
        } else if (this.css) {
          let from = this.opts.from ? this.toUrl(this.path(this.opts.from)) : "<no source>";
          this.map.setSourceContent(from, this.css);
        }
      }
      sourcePath(node) {
        if (this.mapOpts.from) {
          return this.toUrl(this.mapOpts.from);
        } else if (this.usesFileUrls) {
          return this.toFileUrl(node.source.input.from);
        } else {
          return this.toUrl(this.path(node.source.input.from));
        }
      }
      toBase64(str) {
        if (Buffer) {
          return Buffer.from(str).toString("base64");
        } else {
          return window.btoa(unescape(encodeURIComponent(str)));
        }
      }
      toFileUrl(path) {
        let cached = this.memoizedFileURLs.get(path);
        if (cached) return cached;
        if (pathToFileURL) {
          let fileURL = pathToFileURL(path).toString();
          this.memoizedFileURLs.set(path, fileURL);
          return fileURL;
        } else {
          throw new Error(
            "`map.absolute` option is not available in this PostCSS build"
          );
        }
      }
      toUrl(path) {
        let cached = this.memoizedURLs.get(path);
        if (cached) return cached;
        if (sep8 === "\\") {
          path = path.replace(/\\/g, "/");
        }
        let url = encodeURI(path).replace(/[#?]/g, encodeURIComponent);
        this.memoizedURLs.set(path, url);
        return url;
      }
    };
    module2.exports = MapGenerator;
  }
});

// node_modules/postcss/lib/parser.js
var require_parser = __commonJS({
  "node_modules/postcss/lib/parser.js"(exports3, module2) {
    "use strict";
    var AtRule2 = require_at_rule();
    var Comment2 = require_comment();
    var Declaration2 = require_declaration();
    var Root2 = require_root();
    var Rule2 = require_rule();
    var tokenizer = require_tokenize();
    var SAFE_COMMENT_NEIGHBOR = {
      empty: true,
      space: true
    };
    function findLastWithPosition(tokens) {
      for (let i = tokens.length - 1; i >= 0; i--) {
        let token = tokens[i];
        let pos = token[3] || token[2];
        if (pos) return pos;
      }
    }
    function tokensToString(tokens, from, to) {
      let result = "";
      for (let i = from; i < to; i++) result += tokens[i][1];
      return result;
    }
    var Parser = class {
      constructor(input2) {
        this.input = input2;
        this.root = new Root2();
        this.current = this.root;
        this.spaces = "";
        this.semicolon = false;
        this.createTokenizer();
        this.root.source = { input: input2, start: { column: 1, line: 1, offset: 0 } };
      }
      atrule(token) {
        let node = new AtRule2();
        node.name = token[1].slice(1);
        if (node.name === "") {
          this.unnamedAtrule(node, token);
        }
        this.init(node, token[2]);
        let type;
        let prev;
        let shift;
        let last = false;
        let open = false;
        let params = [];
        let brackets = [];
        while (!this.tokenizer.endOfFile()) {
          token = this.tokenizer.nextToken();
          type = token[0];
          if (type === "(" || type === "[") {
            brackets.push(type === "(" ? ")" : "]");
          } else if (type === "{" && brackets.length > 0) {
            brackets.push("}");
          } else if (type === brackets[brackets.length - 1]) {
            brackets.pop();
          }
          if (brackets.length === 0) {
            if (type === ";") {
              node.source.end = this.getPosition(token[2]);
              node.source.end.offset++;
              this.semicolon = true;
              break;
            } else if (type === "{") {
              open = true;
              break;
            } else if (type === "}") {
              if (params.length > 0) {
                shift = params.length - 1;
                prev = params[shift];
                while (prev && prev[0] === "space") {
                  prev = params[--shift];
                }
                if (prev) {
                  node.source.end = this.getPosition(prev[3] || prev[2]);
                  node.source.end.offset++;
                }
              }
              this.end(token);
              break;
            } else {
              params.push(token);
            }
          } else {
            params.push(token);
          }
          if (this.tokenizer.endOfFile()) {
            last = true;
            break;
          }
        }
        node.raws.between = this.spacesAndCommentsFromEnd(params);
        if (params.length) {
          node.raws.afterName = this.spacesAndCommentsFromStart(params);
          this.raw(node, "params", params);
          if (last) {
            token = params[params.length - 1];
            node.source.end = this.getPosition(token[3] || token[2]);
            node.source.end.offset++;
            this.spaces = node.raws.between;
            node.raws.between = "";
          }
        } else {
          node.raws.afterName = "";
          node.params = "";
        }
        if (open) {
          node.nodes = [];
          this.current = node;
        }
      }
      checkMissedSemicolon(tokens) {
        let colon = this.colon(tokens);
        if (colon === false) return;
        let founded = 0;
        let token;
        for (let j = colon - 1; j >= 0; j--) {
          token = tokens[j];
          if (token[0] !== "space") {
            founded += 1;
            if (founded === 2) break;
          }
        }
        throw this.input.error(
          "Missed semicolon",
          token[0] === "word" ? token[3] + 1 : token[2]
        );
      }
      colon(tokens) {
        let brackets = 0;
        let prev, token, type;
        for (let [i, element] of tokens.entries()) {
          token = element;
          type = token[0];
          if (type === "(") {
            brackets += 1;
          }
          if (type === ")") {
            brackets -= 1;
          }
          if (brackets === 0 && type === ":") {
            if (!prev) {
              this.doubleColon(token);
            } else if (prev[0] === "word" && prev[1] === "progid") {
              continue;
            } else {
              return i;
            }
          }
          prev = token;
        }
        return false;
      }
      comment(token) {
        let node = new Comment2();
        this.init(node, token[2]);
        node.source.end = this.getPosition(token[3] || token[2]);
        node.source.end.offset++;
        let text2 = token[1].slice(2, -2);
        if (!text2.trim()) {
          node.text = "";
          node.raws.left = text2;
          node.raws.right = "";
        } else {
          let match = text2.match(/^(\s*)([^]*\S)(\s*)$/);
          node.text = match[2];
          node.raws.left = match[1];
          node.raws.right = match[3];
        }
      }
      createTokenizer() {
        this.tokenizer = tokenizer(this.input);
      }
      decl(tokens, customProperty) {
        let node = new Declaration2();
        this.init(node, tokens[0][2]);
        let last = tokens[tokens.length - 1];
        if (last[0] === ";") {
          this.semicolon = true;
          tokens.pop();
        }
        node.source.end = this.getPosition(
          last[3] || last[2] || findLastWithPosition(tokens)
        );
        node.source.end.offset++;
        let start = 0;
        while (tokens[start][0] !== "word") {
          if (start === tokens.length - 1) this.unknownWord([tokens[start]]);
          start++;
        }
        node.raws.before += tokensToString(tokens, 0, start);
        node.source.start = this.getPosition(tokens[start][2]);
        let propStart = start;
        while (start < tokens.length) {
          let type = tokens[start][0];
          if (type === ":" || type === "space" || type === "comment") {
            break;
          }
          start++;
        }
        node.prop = tokensToString(tokens, propStart, start);
        let betweenStart = start;
        let token;
        while (start < tokens.length) {
          token = tokens[start];
          start++;
          if (token[0] === ":") break;
          if (token[0] === "word" && /\w/.test(token[1])) {
            this.unknownWord([token]);
          }
        }
        node.raws.between = tokensToString(tokens, betweenStart, start);
        if (node.prop[0] === "_" || node.prop[0] === "*") {
          node.raws.before += node.prop[0];
          node.prop = node.prop.slice(1);
        }
        let firstSpacesStart = start;
        while (start < tokens.length) {
          let next = tokens[start][0];
          if (next !== "space" && next !== "comment") break;
          start++;
        }
        let firstSpaces = tokens.slice(firstSpacesStart, start);
        tokens = tokens.slice(start);
        this.precheckMissedSemicolon(tokens);
        for (let i = tokens.length - 1; i >= 0; i--) {
          token = tokens[i];
          if (token[1].toLowerCase() === "!important") {
            node.important = true;
            let string = this.stringFrom(tokens, i);
            string = this.spacesFromEnd(tokens) + string;
            if (string !== " !important") node.raws.important = string;
            break;
          } else if (token[1].toLowerCase() === "important") {
            let cache = tokens.slice(0);
            let str = "";
            let bang = false;
            for (let j = i; j > 0; j--) {
              let type = cache[j][0];
              if (bang && type !== "space") {
                break;
              }
              let value = cache.pop()[1];
              str = value + str;
              let trimmed = value.trim();
              if (trimmed.length > 0) bang = trimmed[0] === "!";
            }
            if (bang) {
              node.important = true;
              node.raws.important = str;
              tokens = cache;
            }
          }
          if (token[0] !== "space" && token[0] !== "comment") {
            break;
          }
        }
        let hasWord2 = tokens.some((i) => i[0] !== "space" && i[0] !== "comment");
        if (hasWord2) {
          node.raws.between += firstSpaces.map((i) => i[1]).join("");
          firstSpaces = [];
        }
        this.raw(node, "value", firstSpaces.concat(tokens), customProperty);
        if (node.value.includes(":") && !customProperty) {
          this.checkMissedSemicolon(tokens);
        }
      }
      doubleColon(token) {
        throw this.input.error(
          "Double colon",
          { offset: token[2] },
          { offset: token[2] + token[1].length }
        );
      }
      emptyRule(token) {
        let node = new Rule2();
        this.init(node, token[2]);
        node.selector = "";
        node.raws.between = "";
        this.current = node;
      }
      end(token) {
        if (this.current.nodes && this.current.nodes.length) {
          this.current.raws.semicolon = this.semicolon;
        }
        this.semicolon = false;
        this.current.raws.after = (this.current.raws.after || "") + this.spaces;
        this.spaces = "";
        if (this.current.parent) {
          this.current.source.end = this.getPosition(token[2]);
          this.current.source.end.offset++;
          this.current = this.current.parent;
        } else {
          this.unexpectedClose(token);
        }
      }
      endFile() {
        if (this.current.parent) this.unclosedBlock();
        if (this.current.nodes && this.current.nodes.length) {
          this.current.raws.semicolon = this.semicolon;
        }
        this.current.raws.after = (this.current.raws.after || "") + this.spaces;
        this.root.source.end = this.getPosition(this.tokenizer.position());
      }
      freeSemicolon(token) {
        this.spaces += token[1];
        if (this.current.nodes) {
          let prev = this.current.nodes[this.current.nodes.length - 1];
          if (prev && prev.type === "rule" && !prev.raws.ownSemicolon) {
            prev.raws.ownSemicolon = this.spaces;
            this.spaces = "";
            prev.source.end = this.getPosition(token[2]);
            prev.source.end.offset++;
          }
        }
      }
      // Helpers
      getPosition(offset) {
        let pos = this.input.fromOffset(offset);
        return {
          column: pos.col,
          line: pos.line,
          offset
        };
      }
      init(node, offset) {
        this.current.push(node);
        node.source = {
          input: this.input,
          start: this.getPosition(offset)
        };
        node.raws.before = this.spaces;
        this.spaces = "";
        if (node.type !== "comment") this.semicolon = false;
      }
      other(start) {
        let end = false;
        let type = null;
        let colon = false;
        let bracket = null;
        let brackets = [];
        let customProperty = start[1].startsWith("--");
        let tokens = [];
        let token = start;
        while (token) {
          type = token[0];
          tokens.push(token);
          if (type === "(" || type === "[") {
            if (!bracket) bracket = token;
            brackets.push(type === "(" ? ")" : "]");
          } else if (customProperty && colon && type === "{") {
            if (!bracket) bracket = token;
            brackets.push("}");
          } else if (brackets.length === 0) {
            if (type === ";") {
              if (colon) {
                this.decl(tokens, customProperty);
                return;
              } else {
                break;
              }
            } else if (type === "{") {
              this.rule(tokens);
              return;
            } else if (type === "}") {
              this.tokenizer.back(tokens.pop());
              end = true;
              break;
            } else if (type === ":") {
              colon = true;
            }
          } else if (type === brackets[brackets.length - 1]) {
            brackets.pop();
            if (brackets.length === 0) bracket = null;
          }
          token = this.tokenizer.nextToken();
        }
        if (this.tokenizer.endOfFile()) end = true;
        if (brackets.length > 0) this.unclosedBracket(bracket);
        if (end && colon) {
          if (!customProperty) {
            while (tokens.length) {
              token = tokens[tokens.length - 1][0];
              if (token !== "space" && token !== "comment") break;
              this.tokenizer.back(tokens.pop());
            }
          }
          this.decl(tokens, customProperty);
        } else {
          this.unknownWord(tokens);
        }
      }
      parse() {
        let token;
        while (!this.tokenizer.endOfFile()) {
          token = this.tokenizer.nextToken();
          switch (token[0]) {
            case "space":
              this.spaces += token[1];
              break;
            case ";":
              this.freeSemicolon(token);
              break;
            case "}":
              this.end(token);
              break;
            case "comment":
              this.comment(token);
              break;
            case "at-word":
              this.atrule(token);
              break;
            case "{":
              this.emptyRule(token);
              break;
            default:
              this.other(token);
              break;
          }
        }
        this.endFile();
      }
      precheckMissedSemicolon() {
      }
      raw(node, prop, tokens, customProperty) {
        let token, type;
        let length = tokens.length;
        let value = "";
        let last = "";
        let clean = true;
        let next, prev;
        for (let i = 0; i < length; i += 1) {
          token = tokens[i];
          type = token[0];
          if (type === "space" && i === length - 1 && !customProperty) {
            clean = false;
          } else if (type === "comment") {
            prev = tokens[i - 1] ? tokens[i - 1][0] : "empty";
            next = tokens[i + 1] ? tokens[i + 1][0] : "empty";
            if (!SAFE_COMMENT_NEIGHBOR[prev] && !SAFE_COMMENT_NEIGHBOR[next]) {
              if (last === ",") {
                clean = false;
              } else {
                value += token[1];
                last = token[1].slice(-1);
              }
            } else {
              clean = false;
            }
          } else {
            value += token[1];
            last = token[1].slice(-1);
          }
        }
        if (!clean) {
          let raw = tokens.reduce((all, i) => all + i[1], "");
          node.raws[prop] = { raw, value };
        }
        node[prop] = value;
      }
      rule(tokens) {
        tokens.pop();
        let node = new Rule2();
        this.init(node, tokens[0][2]);
        node.raws.between = this.spacesAndCommentsFromEnd(tokens);
        this.raw(node, "selector", tokens);
        this.current = node;
      }
      spacesAndCommentsFromEnd(tokens) {
        let lastTokenType;
        let spaces = "";
        while (tokens.length) {
          lastTokenType = tokens[tokens.length - 1][0];
          if (lastTokenType !== "space" && lastTokenType !== "comment") break;
          spaces = tokens.pop()[1] + spaces;
        }
        return spaces;
      }
      // Errors
      spacesAndCommentsFromStart(tokens) {
        let next;
        let spaces = "";
        while (tokens.length) {
          next = tokens[0][0];
          if (next !== "space" && next !== "comment") break;
          spaces += tokens.shift()[1];
        }
        return spaces;
      }
      spacesFromEnd(tokens) {
        let lastTokenType;
        let spaces = "";
        while (tokens.length) {
          lastTokenType = tokens[tokens.length - 1][0];
          if (lastTokenType !== "space") break;
          spaces = tokens.pop()[1] + spaces;
        }
        return spaces;
      }
      stringFrom(tokens, from) {
        let result = "";
        for (let i = from; i < tokens.length; i++) {
          result += tokens[i][1];
        }
        tokens.splice(from, tokens.length - from);
        return result;
      }
      unclosedBlock() {
        let pos = this.current.source.start;
        throw this.input.error("Unclosed block", pos.line, pos.column);
      }
      unclosedBracket(bracket) {
        throw this.input.error(
          "Unclosed bracket",
          { offset: bracket[2] },
          { offset: bracket[2] + 1 }
        );
      }
      unexpectedClose(token) {
        throw this.input.error(
          "Unexpected }",
          { offset: token[2] },
          { offset: token[2] + 1 }
        );
      }
      unknownWord(tokens) {
        throw this.input.error(
          "Unknown word " + tokens[0][1],
          { offset: tokens[0][2] },
          { offset: tokens[0][2] + tokens[0][1].length }
        );
      }
      unnamedAtrule(node, token) {
        throw this.input.error(
          "At-rule without name",
          { offset: token[2] },
          { offset: token[2] + token[1].length }
        );
      }
    };
    module2.exports = Parser;
  }
});

// node_modules/postcss/lib/parse.js
var require_parse = __commonJS({
  "node_modules/postcss/lib/parse.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var Input2 = require_input();
    var Parser = require_parser();
    function parse4(css, opts) {
      let input2 = new Input2(css, opts);
      let parser = new Parser(input2);
      try {
        parser.parse();
      } catch (e) {
        if (process.env.NODE_ENV !== "production") {
          if (e.name === "CssSyntaxError" && opts && opts.from) {
            if (/\.scss$/i.test(opts.from)) {
              e.message += "\nYou tried to parse SCSS with the standard CSS parser; try again with the postcss-scss parser";
            } else if (/\.sass/i.test(opts.from)) {
              e.message += "\nYou tried to parse Sass with the standard CSS parser; try again with the postcss-sass parser";
            } else if (/\.less$/i.test(opts.from)) {
              e.message += "\nYou tried to parse Less with the standard CSS parser; try again with the postcss-less parser";
            }
          }
        }
        throw e;
      }
      return parser.root;
    }
    module2.exports = parse4;
    parse4.default = parse4;
    Container2.registerParse(parse4);
  }
});

// node_modules/postcss/lib/warning.js
var require_warning = __commonJS({
  "node_modules/postcss/lib/warning.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var { my } = require_symbols();
    var Warning2 = class {
      constructor(text2, opts = {}) {
        this.type = "warning";
        this.text = text2;
        if (opts.node && opts.node.source) {
          if (!opts.node[my]) {
            Container2.rebuild(opts.node);
          }
          let range = opts.node.rangeBy(opts);
          this.line = range.start.line;
          this.column = range.start.column;
          this.endLine = range.end.line;
          this.endColumn = range.end.column;
        }
        for (let opt in opts) this[opt] = opts[opt];
      }
      toString() {
        if (this.node) {
          return this.node.error(this.text, {
            index: this.index,
            plugin: this.plugin,
            start: this.start,
            word: this.word
          }).message;
        }
        if (this.plugin) {
          return this.plugin + ": " + this.text;
        }
        return this.text;
      }
    };
    module2.exports = Warning2;
    Warning2.default = Warning2;
  }
});

// node_modules/postcss/lib/result.js
var require_result = __commonJS({
  "node_modules/postcss/lib/result.js"(exports3, module2) {
    "use strict";
    var Warning2 = require_warning();
    var Result2 = class {
      get content() {
        return this.css;
      }
      constructor(processor, root2, opts) {
        this.processor = processor;
        this.messages = [];
        this.root = root2;
        this.opts = opts;
        this.css = "";
        this.map = void 0;
      }
      toString() {
        return this.css;
      }
      warn(text2, opts = {}) {
        if (!opts.plugin) {
          if (this.lastPlugin && this.lastPlugin.postcssPlugin) {
            opts.plugin = this.lastPlugin.postcssPlugin;
          }
        }
        let warning = new Warning2(text2, opts);
        this.messages.push(warning);
        return warning;
      }
      warnings() {
        return this.messages.filter((i) => i.type === "warning");
      }
    };
    module2.exports = Result2;
    Result2.default = Result2;
  }
});

// node_modules/postcss/lib/warn-once.js
var require_warn_once = __commonJS({
  "node_modules/postcss/lib/warn-once.js"(exports3, module2) {
    "use strict";
    var printed = {};
    module2.exports = function warnOnce(message) {
      if (printed[message]) return;
      printed[message] = true;
      if (typeof console !== "undefined" && console.warn) {
        console.warn(message);
      }
    };
  }
});

// node_modules/postcss/lib/lazy-result.js
var require_lazy_result = __commonJS({
  "node_modules/postcss/lib/lazy-result.js"(exports3, module2) {
    "use strict";
    var Container2 = require_container();
    var Document2 = require_document();
    var MapGenerator = require_map_generator();
    var parse4 = require_parse();
    var Result2 = require_result();
    var Root2 = require_root();
    var stringify2 = require_stringify();
    var { isClean, my } = require_symbols();
    var warnOnce = require_warn_once();
    var TYPE_TO_CLASS_NAME = {
      atrule: "AtRule",
      comment: "Comment",
      decl: "Declaration",
      document: "Document",
      root: "Root",
      rule: "Rule"
    };
    var PLUGIN_PROPS = {
      AtRule: true,
      AtRuleExit: true,
      Comment: true,
      CommentExit: true,
      Declaration: true,
      DeclarationExit: true,
      Document: true,
      DocumentExit: true,
      Once: true,
      OnceExit: true,
      postcssPlugin: true,
      prepare: true,
      Root: true,
      RootExit: true,
      Rule: true,
      RuleExit: true
    };
    var NOT_VISITORS = {
      Once: true,
      postcssPlugin: true,
      prepare: true
    };
    var CHILDREN = 0;
    function isPromise(obj) {
      return typeof obj === "object" && typeof obj.then === "function";
    }
    function getEvents(node) {
      let key2 = false;
      let type = TYPE_TO_CLASS_NAME[node.type];
      if (node.type === "decl") {
        key2 = node.prop.toLowerCase();
      } else if (node.type === "atrule") {
        key2 = node.name.toLowerCase();
      }
      if (key2 && node.append) {
        return [
          type,
          type + "-" + key2,
          CHILDREN,
          type + "Exit",
          type + "Exit-" + key2
        ];
      } else if (key2) {
        return [type, type + "-" + key2, type + "Exit", type + "Exit-" + key2];
      } else if (node.append) {
        return [type, CHILDREN, type + "Exit"];
      } else {
        return [type, type + "Exit"];
      }
    }
    function toStack(node) {
      let events;
      if (node.type === "document") {
        events = ["Document", CHILDREN, "DocumentExit"];
      } else if (node.type === "root") {
        events = ["Root", CHILDREN, "RootExit"];
      } else {
        events = getEvents(node);
      }
      return {
        eventIndex: 0,
        events,
        iterator: 0,
        node,
        visitorIndex: 0,
        visitors: []
      };
    }
    function cleanMarks(node) {
      let stack = [node];
      while (stack.length > 0) {
        let next = stack.pop();
        next[isClean] = false;
        if (next.nodes) {
          for (let i of next.nodes) stack.push(i);
        }
      }
      return node;
    }
    var postcss2 = {};
    var LazyResult = class _LazyResult {
      get content() {
        return this.stringify().content;
      }
      get css() {
        return this.stringify().css;
      }
      get map() {
        return this.stringify().map;
      }
      get messages() {
        return this.sync().messages;
      }
      get opts() {
        return this.result.opts;
      }
      get processor() {
        return this.result.processor;
      }
      get root() {
        return this.sync().root;
      }
      get [Symbol.toStringTag]() {
        return "LazyResult";
      }
      constructor(processor, css, opts) {
        this.stringified = false;
        this.processed = false;
        let root2;
        if (typeof css === "object" && css !== null && (css.type === "root" || css.type === "document")) {
          root2 = cleanMarks(css);
        } else if (css instanceof _LazyResult || css instanceof Result2) {
          root2 = cleanMarks(css.root);
          if (css.map) {
            if (typeof opts.map === "undefined") opts.map = {};
            if (!opts.map.inline) opts.map.inline = false;
            opts.map.prev = css.map;
          }
        } else {
          let parser = parse4;
          if (opts.syntax) parser = opts.syntax.parse;
          if (opts.parser) parser = opts.parser;
          if (parser.parse) parser = parser.parse;
          try {
            root2 = parser(css, opts);
          } catch (error) {
            this.processed = true;
            this.error = error;
          }
          if (root2 && !root2[my]) {
            Container2.rebuild(root2);
          }
        }
        this.result = new Result2(processor, root2, opts);
        this.helpers = { ...postcss2, postcss: postcss2, result: this.result };
        this.plugins = this.processor.plugins.map((plugin2) => {
          if (typeof plugin2 === "object" && plugin2.prepare) {
            return { ...plugin2, ...plugin2.prepare(this.result) };
          } else {
            return plugin2;
          }
        });
      }
      async() {
        if (this.error) return Promise.reject(this.error);
        if (this.processed) return Promise.resolve(this.result);
        if (!this.processing) {
          this.processing = this.runAsync();
        }
        return this.processing;
      }
      catch(onRejected) {
        return this.async().catch(onRejected);
      }
      finally(onFinally) {
        return this.async().finally(onFinally);
      }
      getAsyncError() {
        throw new Error("Use process(css).then(cb) to work with async plugins");
      }
      handleError(error, node) {
        let plugin2 = this.result.lastPlugin;
        try {
          if (node) node.addToError(error);
          this.error = error;
          if (error.name === "CssSyntaxError" && !error.plugin) {
            error.plugin = plugin2.postcssPlugin;
            error.setMessage();
          } else if (plugin2.postcssVersion) {
            if (process.env.NODE_ENV !== "production") {
              let pluginName = plugin2.postcssPlugin;
              let pluginVer = plugin2.postcssVersion;
              let runtimeVer = this.result.processor.version;
              let a = pluginVer.split(".");
              let b = runtimeVer.split(".");
              if (a[0] !== b[0] || parseInt(a[1]) > parseInt(b[1])) {
                console.error(
                  "Unknown error from PostCSS plugin. Your current PostCSS version is " + runtimeVer + ", but " + pluginName + " uses " + pluginVer + ". Perhaps this is the source of the error below."
                );
              }
            }
          }
        } catch (err) {
          if (console && console.error) console.error(err);
        }
        return error;
      }
      prepareVisitors() {
        this.listeners = {};
        let add = (plugin2, type, cb) => {
          if (!this.listeners[type]) this.listeners[type] = [];
          this.listeners[type].push([plugin2, cb]);
        };
        for (let plugin2 of this.plugins) {
          if (typeof plugin2 === "object") {
            for (let event in plugin2) {
              if (!PLUGIN_PROPS[event] && /^[A-Z]/.test(event)) {
                throw new Error(
                  `Unknown event ${event} in ${plugin2.postcssPlugin}. Try to update PostCSS (${this.processor.version} now).`
                );
              }
              if (!NOT_VISITORS[event]) {
                if (typeof plugin2[event] === "object") {
                  for (let filter in plugin2[event]) {
                    if (filter === "*") {
                      add(plugin2, event, plugin2[event][filter]);
                    } else {
                      add(
                        plugin2,
                        event + "-" + filter.toLowerCase(),
                        plugin2[event][filter]
                      );
                    }
                  }
                } else if (typeof plugin2[event] === "function") {
                  add(plugin2, event, plugin2[event]);
                }
              }
            }
          }
        }
        this.hasListener = Object.keys(this.listeners).length > 0;
      }
      async runAsync() {
        this.plugin = 0;
        for (let i = 0; i < this.plugins.length; i++) {
          let plugin2 = this.plugins[i];
          let promise = this.runOnRoot(plugin2);
          if (isPromise(promise)) {
            try {
              await promise;
            } catch (error) {
              throw this.handleError(error);
            }
          }
        }
        this.prepareVisitors();
        if (this.hasListener) {
          let root2 = this.result.root;
          while (!root2[isClean]) {
            root2[isClean] = true;
            let stack = [toStack(root2)];
            while (stack.length > 0) {
              let promise = this.visitTick(stack);
              if (isPromise(promise)) {
                try {
                  await promise;
                } catch (e) {
                  let node = stack[stack.length - 1].node;
                  throw this.handleError(e, node);
                }
              }
            }
          }
          if (this.listeners.OnceExit) {
            for (let [plugin2, visitor] of this.listeners.OnceExit) {
              this.result.lastPlugin = plugin2;
              try {
                if (root2.type === "document") {
                  let roots = root2.nodes.map(
                    (subRoot) => visitor(subRoot, this.helpers)
                  );
                  await Promise.all(roots);
                } else {
                  await visitor(root2, this.helpers);
                }
              } catch (e) {
                throw this.handleError(e);
              }
            }
          }
        }
        this.processed = true;
        return this.stringify();
      }
      runOnRoot(plugin2) {
        this.result.lastPlugin = plugin2;
        try {
          if (typeof plugin2 === "object" && plugin2.Once) {
            if (this.result.root.type === "document") {
              let roots = this.result.root.nodes.map(
                (root2) => plugin2.Once(root2, this.helpers)
              );
              if (isPromise(roots[0])) {
                return Promise.all(roots);
              }
              return roots;
            }
            return plugin2.Once(this.result.root, this.helpers);
          } else if (typeof plugin2 === "function") {
            return plugin2(this.result.root, this.result);
          }
        } catch (error) {
          throw this.handleError(error);
        }
      }
      stringify() {
        if (this.error) throw this.error;
        if (this.stringified) return this.result;
        this.stringified = true;
        this.sync();
        let opts = this.result.opts;
        let str = stringify2;
        if (opts.syntax) str = opts.syntax.stringify;
        if (opts.stringifier) str = opts.stringifier;
        if (str.stringify) str = str.stringify;
        let rootSource = this.result.root.source;
        if (opts.map === void 0 && !(rootSource && rootSource.input && rootSource.input.map)) {
          let result = "";
          str(this.result.root, (i) => {
            result += i;
          });
          this.result.css = result;
          return this.result;
        }
        let map = new MapGenerator(str, this.result.root, this.result.opts);
        let data = map.generate();
        this.result.css = data[0];
        this.result.map = data[1];
        return this.result;
      }
      sync() {
        if (this.error) throw this.error;
        if (this.processed) return this.result;
        this.processed = true;
        if (this.processing) {
          throw this.getAsyncError();
        }
        for (let plugin2 of this.plugins) {
          let promise = this.runOnRoot(plugin2);
          if (isPromise(promise)) {
            throw this.getAsyncError();
          }
        }
        this.prepareVisitors();
        if (this.hasListener) {
          let root2 = this.result.root;
          while (!root2[isClean]) {
            root2[isClean] = true;
            this.walkSync(root2);
          }
          if (this.listeners.OnceExit) {
            if (root2.type === "document") {
              for (let subRoot of root2.nodes) {
                this.visitSync(this.listeners.OnceExit, subRoot);
              }
            } else {
              this.visitSync(this.listeners.OnceExit, root2);
            }
          }
        }
        return this.result;
      }
      then(onFulfilled, onRejected) {
        if (process.env.NODE_ENV !== "production") {
          if (!("from" in this.opts)) {
            warnOnce(
              "Without `from` option PostCSS could generate wrong source map and will not find Browserslist config. Set it to CSS file path or to `undefined` to prevent this warning."
            );
          }
        }
        return this.async().then(onFulfilled, onRejected);
      }
      toString() {
        return this.css;
      }
      visitSync(visitors, node) {
        for (let [plugin2, visitor] of visitors) {
          this.result.lastPlugin = plugin2;
          let promise;
          try {
            promise = visitor(node, this.helpers);
          } catch (e) {
            throw this.handleError(e, node.proxyOf);
          }
          if (node.type !== "root" && node.type !== "document" && !node.parent) {
            return true;
          }
          if (isPromise(promise)) {
            throw this.getAsyncError();
          }
        }
      }
      visitTick(stack) {
        let visit2 = stack[stack.length - 1];
        let { node, visitors } = visit2;
        if (node.type !== "root" && node.type !== "document" && !node.parent) {
          stack.pop();
          return;
        }
        if (visitors.length > 0 && visit2.visitorIndex < visitors.length) {
          let [plugin2, visitor] = visitors[visit2.visitorIndex];
          visit2.visitorIndex += 1;
          if (visit2.visitorIndex === visitors.length) {
            visit2.visitors = [];
            visit2.visitorIndex = 0;
          }
          this.result.lastPlugin = plugin2;
          try {
            return visitor(node.toProxy(), this.helpers);
          } catch (e) {
            throw this.handleError(e, node);
          }
        }
        if (visit2.iterator !== 0) {
          let iterator = visit2.iterator;
          if (visit2.descending) {
            visit2.descending = false;
            node.indexes[iterator] += 1;
          }
          let child;
          while (child = node.nodes[node.indexes[iterator]]) {
            if (!child[isClean]) {
              child[isClean] = true;
              visit2.descending = true;
              stack.push(toStack(child));
              return;
            }
            node.indexes[iterator] += 1;
          }
          visit2.iterator = 0;
          delete node.indexes[iterator];
        }
        let events = visit2.events;
        while (visit2.eventIndex < events.length) {
          let event = events[visit2.eventIndex];
          visit2.eventIndex += 1;
          if (event === CHILDREN) {
            if (node.nodes && node.nodes.length) {
              node[isClean] = true;
              visit2.iterator = node.getIterator();
            }
            return;
          } else if (this.listeners[event]) {
            visit2.visitors = this.listeners[event];
            return;
          }
        }
        stack.pop();
      }
      walkSync(node) {
        node[isClean] = true;
        let stack = [{ eventIndex: 0, events: getEvents(node), iterator: 0, node }];
        while (stack.length > 0) {
          let visit2 = stack[stack.length - 1];
          let visitNode = visit2.node;
          if (visit2.iterator !== 0) {
            let iterator = visit2.iterator;
            if (visit2.descending) {
              visit2.descending = false;
              visitNode.indexes[iterator] += 1;
            }
            let child;
            let descended = false;
            while (child = visitNode.nodes[visitNode.indexes[iterator]]) {
              if (!child[isClean]) {
                child[isClean] = true;
                visit2.descending = true;
                stack.push({
                  eventIndex: 0,
                  events: getEvents(child),
                  iterator: 0,
                  node: child
                });
                descended = true;
                break;
              }
              visitNode.indexes[iterator] += 1;
            }
            if (descended) continue;
            visit2.iterator = 0;
            delete visitNode.indexes[iterator];
          }
          if (visit2.eventIndex < visit2.events.length) {
            let event = visit2.events[visit2.eventIndex];
            visit2.eventIndex += 1;
            if (event === CHILDREN) {
              if (visitNode.nodes && visitNode.nodes.length) {
                visit2.iterator = visitNode.getIterator();
              }
            } else {
              let visitors = this.listeners[event];
              if (visitors) {
                if (this.visitSync(visitors, visitNode.toProxy())) stack.pop();
              }
            }
            continue;
          }
          stack.pop();
        }
      }
      warnings() {
        return this.sync().warnings();
      }
    };
    LazyResult.registerPostcss = (dependant) => {
      postcss2 = dependant;
    };
    module2.exports = LazyResult;
    LazyResult.default = LazyResult;
    Root2.registerLazyResult(LazyResult);
    Document2.registerLazyResult(LazyResult);
  }
});

// node_modules/postcss/lib/no-work-result.js
var require_no_work_result = __commonJS({
  "node_modules/postcss/lib/no-work-result.js"(exports3, module2) {
    "use strict";
    var MapGenerator = require_map_generator();
    var parse4 = require_parse();
    var Result2 = require_result();
    var stringify2 = require_stringify();
    var warnOnce = require_warn_once();
    var NoWorkResult = class {
      get content() {
        return this.result.css;
      }
      get css() {
        return this.result.css;
      }
      get map() {
        return this.result.map;
      }
      get messages() {
        return [];
      }
      get opts() {
        return this.result.opts;
      }
      get processor() {
        return this.result.processor;
      }
      get root() {
        if (this._root) {
          return this._root;
        }
        let root2;
        let parser = parse4;
        try {
          root2 = parser(this._css, this._opts);
        } catch (error) {
          this.error = error;
        }
        if (this.error) {
          throw this.error;
        } else {
          this._root = root2;
          return root2;
        }
      }
      get [Symbol.toStringTag]() {
        return "NoWorkResult";
      }
      constructor(processor, css, opts) {
        css = css.toString();
        this.stringified = false;
        this._processor = processor;
        this._css = css;
        this._opts = opts;
        this._map = void 0;
        let str = stringify2;
        this.result = new Result2(this._processor, void 0, this._opts);
        this.result.css = css;
        let self = this;
        Object.defineProperty(this.result, "root", {
          get() {
            return self.root;
          }
        });
        let map = new MapGenerator(str, void 0, this._opts, css);
        if (map.isMap()) {
          let [generatedCSS, generatedMap] = map.generate();
          if (generatedCSS) {
            this.result.css = generatedCSS;
          }
          if (generatedMap) {
            this.result.map = generatedMap;
          }
        } else {
          map.clearAnnotation();
          this.result.css = map.css;
        }
      }
      async() {
        if (this.error) return Promise.reject(this.error);
        return Promise.resolve(this.result);
      }
      catch(onRejected) {
        return this.async().catch(onRejected);
      }
      finally(onFinally) {
        return this.async().finally(onFinally);
      }
      sync() {
        if (this.error) throw this.error;
        return this.result;
      }
      then(onFulfilled, onRejected) {
        if (process.env.NODE_ENV !== "production") {
          if (!("from" in this._opts)) {
            warnOnce(
              "Without `from` option PostCSS could generate wrong source map and will not find Browserslist config. Set it to CSS file path or to `undefined` to prevent this warning."
            );
          }
        }
        return this.async().then(onFulfilled, onRejected);
      }
      toString() {
        return this._css;
      }
      warnings() {
        return [];
      }
    };
    module2.exports = NoWorkResult;
    NoWorkResult.default = NoWorkResult;
  }
});

// node_modules/postcss/lib/processor.js
var require_processor = __commonJS({
  "node_modules/postcss/lib/processor.js"(exports3, module2) {
    "use strict";
    var Document2 = require_document();
    var LazyResult = require_lazy_result();
    var NoWorkResult = require_no_work_result();
    var Root2 = require_root();
    var Processor2 = class {
      constructor(plugins = []) {
        this.version = "8.5.34";
        this.plugins = this.normalize(plugins);
      }
      normalize(plugins) {
        let normalized = [];
        for (let i of plugins) {
          if (i.postcss === true) {
            i = i();
          } else if (i.postcss) {
            i = i.postcss;
          }
          if (typeof i === "object" && Array.isArray(i.plugins)) {
            normalized = normalized.concat(i.plugins);
          } else if (typeof i === "object" && i.postcssPlugin) {
            normalized.push(i);
          } else if (typeof i === "function") {
            normalized.push(i);
          } else if (typeof i === "object" && (i.parse || i.stringify)) {
            if (process.env.NODE_ENV !== "production") {
              throw new Error(
                "PostCSS syntaxes cannot be used as plugins. Instead, please use one of the syntax/parser/stringifier options as outlined in your PostCSS runner documentation."
              );
            }
          } else {
            throw new Error(i + " is not a PostCSS plugin");
          }
        }
        return normalized;
      }
      process(css, opts = {}) {
        if (!this.plugins.length && !opts.parser && !opts.stringifier && !opts.syntax) {
          return new NoWorkResult(this, css, opts);
        } else {
          return new LazyResult(this, css, opts);
        }
      }
      use(plugin2) {
        this.plugins = this.plugins.concat(this.normalize([plugin2]));
        return this;
      }
    };
    module2.exports = Processor2;
    Processor2.default = Processor2;
    Root2.registerProcessor(Processor2);
    Document2.registerProcessor(Processor2);
  }
});

// node_modules/postcss/lib/postcss.js
var require_postcss = __commonJS({
  "node_modules/postcss/lib/postcss.js"(exports3, module2) {
    "use strict";
    var AtRule2 = require_at_rule();
    var Comment2 = require_comment();
    var Container2 = require_container();
    var CssSyntaxError2 = require_css_syntax_error();
    var Declaration2 = require_declaration();
    var Document2 = require_document();
    var fromJSON2 = require_fromJSON();
    var Input2 = require_input();
    var LazyResult = require_lazy_result();
    var list2 = require_list();
    var Node2 = require_node();
    var parse4 = require_parse();
    var Processor2 = require_processor();
    var Result2 = require_result();
    var Root2 = require_root();
    var Rule2 = require_rule();
    var stringify2 = require_stringify();
    var Warning2 = require_warning();
    function postcss2(...plugins) {
      if (plugins.length === 1 && Array.isArray(plugins[0])) {
        plugins = plugins[0];
      }
      return new Processor2(plugins);
    }
    postcss2.plugin = function plugin2(name, initializer) {
      let warningPrinted = false;
      function creator(...args) {
        if (console && console.warn && !warningPrinted) {
          warningPrinted = true;
          console.warn(
            name + ": postcss.plugin was deprecated. Migration guide:\nhttps://evilmartians.com/chronicles/postcss-8-plugin-migration"
          );
          if (process.env.LANG && process.env.LANG.startsWith("zh")) {
            console.warn(
              name + ": 里面 postcss.plugin 被弃用. 迁移指南:\nhttps://www.w3ctech.com/topic/2226"
            );
          }
        }
        let transformer = initializer(...args);
        transformer.postcssPlugin = name;
        transformer.postcssVersion = new Processor2().version;
        return transformer;
      }
      let cache;
      Object.defineProperty(creator, "postcss", {
        get() {
          if (!cache) cache = creator();
          return cache;
        }
      });
      creator.process = function(css, processOpts, pluginOpts) {
        return postcss2([creator(pluginOpts)]).process(css, processOpts);
      };
      return creator;
    };
    postcss2.stringify = stringify2;
    postcss2.parse = parse4;
    postcss2.fromJSON = fromJSON2;
    postcss2.list = list2;
    postcss2.comment = (defaults) => new Comment2(defaults);
    postcss2.atRule = (defaults) => new AtRule2(defaults);
    postcss2.decl = (defaults) => new Declaration2(defaults);
    postcss2.rule = (defaults) => new Rule2(defaults);
    postcss2.root = (defaults) => new Root2(defaults);
    postcss2.document = (defaults) => new Document2(defaults);
    postcss2.CssSyntaxError = CssSyntaxError2;
    postcss2.Declaration = Declaration2;
    postcss2.Container = Container2;
    postcss2.Processor = Processor2;
    postcss2.Document = Document2;
    postcss2.Comment = Comment2;
    postcss2.Warning = Warning2;
    postcss2.AtRule = AtRule2;
    postcss2.Result = Result2;
    postcss2.Input = Input2;
    postcss2.Rule = Rule2;
    postcss2.Root = Root2;
    postcss2.Node = Node2;
    LazyResult.registerPostcss(postcss2);
    module2.exports = postcss2;
    postcss2.default = postcss2;
  }
});

// node_modules/postcss-value-parser/lib/parse.js
var require_parse2 = __commonJS({
  "node_modules/postcss-value-parser/lib/parse.js"(exports3, module2) {
    var openParentheses = "(".charCodeAt(0);
    var closeParentheses = ")".charCodeAt(0);
    var singleQuote = "'".charCodeAt(0);
    var doubleQuote = '"'.charCodeAt(0);
    var backslash = "\\".charCodeAt(0);
    var slash = "/".charCodeAt(0);
    var comma = ",".charCodeAt(0);
    var colon = ":".charCodeAt(0);
    var star = "*".charCodeAt(0);
    var uLower = "u".charCodeAt(0);
    var uUpper = "U".charCodeAt(0);
    var plus = "+".charCodeAt(0);
    var isUnicodeRange = /^[a-f0-9?-]+$/i;
    module2.exports = function(input2) {
      var tokens = [];
      var value = input2;
      var next, quote, prev, token, escape2, escapePos, whitespacePos, parenthesesOpenPos;
      var pos = 0;
      var code = value.charCodeAt(pos);
      var max = value.length;
      var stack = [{ nodes: tokens }];
      var balanced = 0;
      var parent;
      var name = "";
      var before = "";
      var after = "";
      while (pos < max) {
        if (code <= 32) {
          next = pos;
          do {
            next += 1;
            code = value.charCodeAt(next);
          } while (code <= 32);
          token = value.slice(pos, next);
          prev = tokens[tokens.length - 1];
          if (code === closeParentheses && balanced) {
            after = token;
          } else if (prev && prev.type === "div") {
            prev.after = token;
            prev.sourceEndIndex += token.length;
          } else if (code === comma || code === colon || code === slash && value.charCodeAt(next + 1) !== star && (!parent || parent && parent.type === "function" && parent.value !== "calc")) {
            before = token;
          } else {
            tokens.push({
              type: "space",
              sourceIndex: pos,
              sourceEndIndex: next,
              value: token
            });
          }
          pos = next;
        } else if (code === singleQuote || code === doubleQuote) {
          next = pos;
          quote = code === singleQuote ? "'" : '"';
          token = {
            type: "string",
            sourceIndex: pos,
            quote
          };
          do {
            escape2 = false;
            next = value.indexOf(quote, next + 1);
            if (~next) {
              escapePos = next;
              while (value.charCodeAt(escapePos - 1) === backslash) {
                escapePos -= 1;
                escape2 = !escape2;
              }
            } else {
              value += quote;
              next = value.length - 1;
              token.unclosed = true;
            }
          } while (escape2);
          token.value = value.slice(pos + 1, next);
          token.sourceEndIndex = token.unclosed ? next : next + 1;
          tokens.push(token);
          pos = next + 1;
          code = value.charCodeAt(pos);
        } else if (code === slash && value.charCodeAt(pos + 1) === star) {
          next = value.indexOf("*/", pos);
          token = {
            type: "comment",
            sourceIndex: pos,
            sourceEndIndex: next + 2
          };
          if (next === -1) {
            token.unclosed = true;
            next = value.length;
            token.sourceEndIndex = next;
          }
          token.value = value.slice(pos + 2, next);
          tokens.push(token);
          pos = next + 2;
          code = value.charCodeAt(pos);
        } else if ((code === slash || code === star) && parent && parent.type === "function" && parent.value === "calc") {
          token = value[pos];
          tokens.push({
            type: "word",
            sourceIndex: pos - before.length,
            sourceEndIndex: pos + token.length,
            value: token
          });
          pos += 1;
          code = value.charCodeAt(pos);
        } else if (code === slash || code === comma || code === colon) {
          token = value[pos];
          tokens.push({
            type: "div",
            sourceIndex: pos - before.length,
            sourceEndIndex: pos + token.length,
            value: token,
            before,
            after: ""
          });
          before = "";
          pos += 1;
          code = value.charCodeAt(pos);
        } else if (openParentheses === code) {
          next = pos;
          do {
            next += 1;
            code = value.charCodeAt(next);
          } while (code <= 32);
          parenthesesOpenPos = pos;
          token = {
            type: "function",
            sourceIndex: pos - name.length,
            value: name,
            before: value.slice(parenthesesOpenPos + 1, next)
          };
          pos = next;
          if (name === "url" && code !== singleQuote && code !== doubleQuote) {
            next -= 1;
            do {
              escape2 = false;
              next = value.indexOf(")", next + 1);
              if (~next) {
                escapePos = next;
                while (value.charCodeAt(escapePos - 1) === backslash) {
                  escapePos -= 1;
                  escape2 = !escape2;
                }
              } else {
                value += ")";
                next = value.length - 1;
                token.unclosed = true;
              }
            } while (escape2);
            whitespacePos = next;
            do {
              whitespacePos -= 1;
              code = value.charCodeAt(whitespacePos);
            } while (code <= 32);
            if (parenthesesOpenPos < whitespacePos) {
              if (pos !== whitespacePos + 1) {
                token.nodes = [
                  {
                    type: "word",
                    sourceIndex: pos,
                    sourceEndIndex: whitespacePos + 1,
                    value: value.slice(pos, whitespacePos + 1)
                  }
                ];
              } else {
                token.nodes = [];
              }
              if (token.unclosed && whitespacePos + 1 !== next) {
                token.after = "";
                token.nodes.push({
                  type: "space",
                  sourceIndex: whitespacePos + 1,
                  sourceEndIndex: next,
                  value: value.slice(whitespacePos + 1, next)
                });
              } else {
                token.after = value.slice(whitespacePos + 1, next);
                token.sourceEndIndex = next;
              }
            } else {
              token.after = "";
              token.nodes = [];
            }
            pos = next + 1;
            token.sourceEndIndex = token.unclosed ? next : pos;
            code = value.charCodeAt(pos);
            tokens.push(token);
          } else {
            balanced += 1;
            token.after = "";
            token.sourceEndIndex = pos + 1;
            tokens.push(token);
            stack.push(token);
            tokens = token.nodes = [];
            parent = token;
          }
          name = "";
        } else if (closeParentheses === code && balanced) {
          pos += 1;
          code = value.charCodeAt(pos);
          parent.after = after;
          parent.sourceEndIndex += after.length;
          after = "";
          balanced -= 1;
          stack[stack.length - 1].sourceEndIndex = pos;
          stack.pop();
          parent = stack[balanced];
          tokens = parent.nodes;
        } else {
          next = pos;
          do {
            if (code === backslash) {
              next += 1;
            }
            next += 1;
            code = value.charCodeAt(next);
          } while (next < max && !(code <= 32 || code === singleQuote || code === doubleQuote || code === comma || code === colon || code === slash || code === openParentheses || code === star && parent && parent.type === "function" && parent.value === "calc" || code === slash && parent.type === "function" && parent.value === "calc" || code === closeParentheses && balanced));
          token = value.slice(pos, next);
          if (openParentheses === code) {
            name = token;
          } else if ((uLower === token.charCodeAt(0) || uUpper === token.charCodeAt(0)) && plus === token.charCodeAt(1) && isUnicodeRange.test(token.slice(2))) {
            tokens.push({
              type: "unicode-range",
              sourceIndex: pos,
              sourceEndIndex: next,
              value: token
            });
          } else {
            tokens.push({
              type: "word",
              sourceIndex: pos,
              sourceEndIndex: next,
              value: token
            });
          }
          pos = next;
        }
      }
      for (pos = stack.length - 1; pos; pos -= 1) {
        stack[pos].unclosed = true;
        stack[pos].sourceEndIndex = value.length;
      }
      return stack[0].nodes;
    };
  }
});

// node_modules/postcss-value-parser/lib/walk.js
var require_walk = __commonJS({
  "node_modules/postcss-value-parser/lib/walk.js"(exports3, module2) {
    module2.exports = function walk(nodes, cb, bubble) {
      var i, max, node, result;
      for (i = 0, max = nodes.length; i < max; i += 1) {
        node = nodes[i];
        if (!bubble) {
          result = cb(node, i, nodes);
        }
        if (result !== false && node.type === "function" && Array.isArray(node.nodes)) {
          walk(node.nodes, cb, bubble);
        }
        if (bubble) {
          cb(node, i, nodes);
        }
      }
    };
  }
});

// node_modules/postcss-value-parser/lib/stringify.js
var require_stringify2 = __commonJS({
  "node_modules/postcss-value-parser/lib/stringify.js"(exports3, module2) {
    function stringifyNode(node, custom) {
      var type = node.type;
      var value = node.value;
      var buf;
      var customResult;
      if (custom && (customResult = custom(node)) !== void 0) {
        return customResult;
      } else if (type === "word" || type === "space") {
        return value;
      } else if (type === "string") {
        buf = node.quote || "";
        return buf + value + (node.unclosed ? "" : buf);
      } else if (type === "comment") {
        return "/*" + value + (node.unclosed ? "" : "*/");
      } else if (type === "div") {
        return (node.before || "") + value + (node.after || "");
      } else if (Array.isArray(node.nodes)) {
        buf = stringify2(node.nodes, custom);
        if (type !== "function") {
          return buf;
        }
        return value + "(" + (node.before || "") + buf + (node.after || "") + (node.unclosed ? "" : ")");
      }
      return value;
    }
    function stringify2(nodes, custom) {
      var result, i;
      if (Array.isArray(nodes)) {
        result = "";
        for (i = nodes.length - 1; ~i; i -= 1) {
          result = stringifyNode(nodes[i], custom) + result;
        }
        return result;
      }
      return stringifyNode(nodes, custom);
    }
    module2.exports = stringify2;
  }
});

// node_modules/postcss-value-parser/lib/unit.js
var require_unit = __commonJS({
  "node_modules/postcss-value-parser/lib/unit.js"(exports3, module2) {
    var minus = "-".charCodeAt(0);
    var plus = "+".charCodeAt(0);
    var dot = ".".charCodeAt(0);
    var exp = "e".charCodeAt(0);
    var EXP = "E".charCodeAt(0);
    function likeNumber(value) {
      var code = value.charCodeAt(0);
      var nextCode;
      if (code === plus || code === minus) {
        nextCode = value.charCodeAt(1);
        if (nextCode >= 48 && nextCode <= 57) {
          return true;
        }
        var nextNextCode = value.charCodeAt(2);
        if (nextCode === dot && nextNextCode >= 48 && nextNextCode <= 57) {
          return true;
        }
        return false;
      }
      if (code === dot) {
        nextCode = value.charCodeAt(1);
        if (nextCode >= 48 && nextCode <= 57) {
          return true;
        }
        return false;
      }
      if (code >= 48 && code <= 57) {
        return true;
      }
      return false;
    }
    module2.exports = function(value) {
      var pos = 0;
      var length = value.length;
      var code;
      var nextCode;
      var nextNextCode;
      if (length === 0 || !likeNumber(value)) {
        return false;
      }
      code = value.charCodeAt(pos);
      if (code === plus || code === minus) {
        pos++;
      }
      while (pos < length) {
        code = value.charCodeAt(pos);
        if (code < 48 || code > 57) {
          break;
        }
        pos += 1;
      }
      code = value.charCodeAt(pos);
      nextCode = value.charCodeAt(pos + 1);
      if (code === dot && nextCode >= 48 && nextCode <= 57) {
        pos += 2;
        while (pos < length) {
          code = value.charCodeAt(pos);
          if (code < 48 || code > 57) {
            break;
          }
          pos += 1;
        }
      }
      code = value.charCodeAt(pos);
      nextCode = value.charCodeAt(pos + 1);
      nextNextCode = value.charCodeAt(pos + 2);
      if ((code === exp || code === EXP) && (nextCode >= 48 && nextCode <= 57 || (nextCode === plus || nextCode === minus) && nextNextCode >= 48 && nextNextCode <= 57)) {
        pos += nextCode === plus || nextCode === minus ? 3 : 2;
        while (pos < length) {
          code = value.charCodeAt(pos);
          if (code < 48 || code > 57) {
            break;
          }
          pos += 1;
        }
      }
      return {
        number: value.slice(0, pos),
        unit: value.slice(pos)
      };
    };
  }
});

// node_modules/postcss-value-parser/lib/index.js
var require_lib = __commonJS({
  "node_modules/postcss-value-parser/lib/index.js"(exports3, module2) {
    var parse4 = require_parse2();
    var walk = require_walk();
    var stringify2 = require_stringify2();
    function ValueParser(value) {
      if (this instanceof ValueParser) {
        this.nodes = parse4(value);
        return this;
      }
      return new ValueParser(value);
    }
    ValueParser.prototype.toString = function() {
      return Array.isArray(this.nodes) ? stringify2(this.nodes) : "";
    };
    ValueParser.prototype.walk = function(cb, bubble) {
      walk(this.nodes, cb, bubble);
      return this;
    };
    ValueParser.unit = require_unit();
    ValueParser.walk = walk;
    ValueParser.stringify = stringify2;
    module2.exports = ValueParser;
  }
});

// packages/action/src/run.ts
var import_node_fs9 = require("node:fs");
var import_node_crypto2 = require("node:crypto");
var import_node_path15 = require("node:path");

// packages/core/dist/diff.js
var import_node_child_process = require("node:child_process");
var import_node_fs2 = require("node:fs");
var import_node_path2 = require("node:path");

// packages/core/dist/files.js
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");
var disk = {
  exists: import_node_fs.existsSync,
  read: (path) => (0, import_node_fs.readFileSync)(path, "utf8"),
  list: (path) => {
    if (!(0, import_node_fs.existsSync)(path))
      return void 0;
    if (!(0, import_node_fs.statSync)(path).isDirectory())
      return [path];
    return (0, import_node_fs.readdirSync)(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((entry) => disk.list((0, import_node_path.join)(path, entry.name)) ?? []);
  }
};
var isPackage = (file) => /[\\/]node_modules[\\/]/.test(file);

// packages/core/dist/diff.js
var CUSTOM_PROPERTY = /(?<![\w-])(--[\w-]+)['"`]?\s*[:,]/g;
var plain = (line) => line.replace(/\s+/g, "").replace(/[,;]$/, "");
var isBrackets = (line) => /^[\s{}[\](),;]*$/.test(line);
function take(counts, item) {
  const left = counts.get(item) ?? 0;
  if (left === 0)
    return false;
  counts.set(item, left - 1);
  return true;
}
var count = (items) => {
  const counts = /* @__PURE__ */ new Map();
  for (const item of items)
    counts.set(item, (counts.get(item) ?? 0) + 1);
  return counts;
};
var Diff = class {
  base;
  root;
  files = /* @__PURE__ */ new Map();
  /** Custom properties with a line taken out, and not just moved, and the file it was in. */
  gone = [];
  /** What each changed file said before, or undefined if it wasn't there. */
  before = /* @__PURE__ */ new Map();
  constructor(base, root2) {
    this.base = base;
    this.root = root2;
  }
  /** Adds a file that is new as a whole. */
  addNewFile(path) {
    this.files.set((0, import_node_path2.join)(this.root, path), { all: true, added: /* @__PURE__ */ new Set(), removedAfter: /* @__PURE__ */ new Set() });
  }
  /** Reads `git diff -U0`. */
  addPatch(patch) {
    const removedLines = [];
    const addedLines = [];
    let file;
    let oldFile = "";
    let inHunk = false;
    let hunk;
    const closeHunk = () => {
      if (!hunk)
        return;
      removedLines.push(...hunk.removed.map((text2) => ({ file: oldFile, text: text2 })));
      if (file) {
        const changes = this.changes(file);
        const same = count(hunk.removed.map(plain));
        let changed = 0;
        hunk.added.forEach((text2, index) => {
          const line = hunk.start + index;
          if (take(same, plain(text2)) || isBrackets(text2))
            return;
          changed++;
          changes.added.add(line);
          addedLines.push(text2);
        });
        const lost = [...same].some(([text2, left]) => left > 0 && !isBrackets(text2));
        if (lost && changed === 0) {
          const content = hunk.removed.findIndex((text2) => !isBrackets(text2));
          changes.removedAfter.add(hunk.start + content);
        }
      }
      hunk = void 0;
    };
    for (const line of patch.split("\n")) {
      if (line.startsWith("diff --git ")) {
        closeHunk();
        inHunk = false;
        file = void 0;
      } else if (!inHunk && line.startsWith("+++ ")) {
        const path = unquote(line.slice(4).replace(/\t$/, ""));
        file = path === "/dev/null" ? void 0 : (0, import_node_path2.join)(this.root, path.replace(/^b\//, ""));
      } else if (!inHunk && line.startsWith("--- ")) {
        const path = unquote(line.slice(4).replace(/\t$/, ""));
        oldFile = (0, import_node_path2.join)(this.root, path.replace(/^a\//, ""));
      } else if (line.startsWith("@@ ")) {
        closeHunk();
        inHunk = true;
        const start = line.match(/\+(\d+)/);
        hunk = { start: Number(start?.[1] ?? 0), removed: [], added: [] };
      } else if (inHunk && line.startsWith("-"))
        hunk?.removed.push(line.slice(1));
      else if (inHunk && line.startsWith("+"))
        hunk?.added.push(line.slice(1));
    }
    closeHunk();
    const added = count(addedLines.map(plain));
    for (const { file: from, text: text2 } of removedLines) {
      if (take(added, plain(text2)))
        continue;
      for (const [, name] of text2.matchAll(CUSTOM_PROPERTY))
        this.gone.push({ name, file: from });
    }
  }
  /** Custom properties taken out of these files and directories. */
  removedFrom(paths) {
    const places = paths.map(real);
    return new Set(this.gone.filter(({ file }) => places.some((place) => isIn(file, place))).map(({ name }) => name));
  }
  /** Notes what a file said before. */
  addBefore(path, text2) {
    this.before.set((0, import_node_path2.join)(this.root, path), text2);
  }
  /** The files as they were. */
  view() {
    const was = (path) => {
      const file = real(path);
      return this.before.has(file) ? { text: this.before.get(file)() } : void 0;
    };
    return {
      exists: (path) => {
        const changed = was(path);
        return changed ? changed.text !== void 0 : disk.exists(path);
      },
      read: (path) => was(path)?.text ?? disk.read(path),
      list: (path) => {
        const changed = was(path);
        if (changed)
          return changed.text === void 0 ? void 0 : [path];
        const here = disk.list(path) ?? [];
        const kept = here.filter((file) => {
          const before = was(file);
          return !before || before.text !== void 0;
        });
        const known = new Set(here.map(real));
        const gone = [...this.before.keys()].filter((file) => file.startsWith(real(path) + import_node_path2.sep) && !known.has(file) && was(file).text !== void 0);
        const files = [...kept, ...gone];
        return files.length ? files : void 0;
      }
    };
  }
  /** True when the diff added or changed any of these lines, or took some from between them. */
  touches({ file, line, endLine }) {
    const changes = this.files.get(real(file));
    if (!changes)
      return false;
    if (changes.all)
      return true;
    for (let at2 = line; at2 <= endLine; at2++) {
      if (changes.added.has(at2))
        return true;
      if (at2 < endLine && changes.removedAfter.has(at2))
        return true;
    }
    return false;
  }
  /** The files that changed and are still there, as full paths. */
  changed() {
    return [...this.before.keys()].filter((file) => disk.exists(file)).sort();
  }
  changes(file) {
    let changes = this.files.get(file);
    if (!changes) {
      changes = { all: false, added: /* @__PURE__ */ new Set(), removedAfter: /* @__PURE__ */ new Set() };
      this.files.set(file, changes);
    }
    return changes;
  }
};
function unquote(path) {
  if (!path.startsWith('"'))
    return path;
  const bytes = path.slice(1, -1).replace(/\\([0-7]{3})/g, (_, octal) => String.fromCharCode(parseInt(octal, 8))).replace(/\\(["\\])/g, "$1").replace(/\\t/g, "	").replace(/\\n/g, "\n");
  return Buffer.from(bytes, "latin1").toString("utf8");
}
var isIn = (file, place) => file === place || file.startsWith(place.endsWith(import_node_path2.sep) ? place : place + import_node_path2.sep);
var resolved = /* @__PURE__ */ new Map();
function real(path) {
  let found = resolved.get(path);
  if (found === void 0) {
    try {
      found = import_node_fs2.realpathSync.native(path);
    } catch {
      const parent = (0, import_node_path2.dirname)(path);
      found = parent === path ? path : (0, import_node_path2.join)(real(parent), (0, import_node_path2.basename)(path));
    }
    resolved.set(path, found);
  }
  return found;
}
function git(directory, args) {
  return (0, import_node_child_process.execFileSync)("git", ["-C", directory, "-c", "core.quotePath=false", ...args], {
    encoding: "utf8",
    maxBuffer: 1 << 30,
    stdio: ["ignore", "pipe", "pipe"]
  });
}
function readDiff(directory, base) {
  let root2;
  try {
    root2 = git(directory, ["rev-parse", "--show-toplevel"]).trim();
  } catch {
    throw new Error(`--diff needs a git repository, and ${directory} isn't in one.`);
  }
  let from;
  try {
    git(root2, ["rev-parse", "--verify", "--quiet", "--end-of-options", `${base}^{commit}`]);
  } catch {
    throw new Error(`--diff: ${base} isn't a commit or branch here. In CI, fetch it first.`);
  }
  try {
    from = git(root2, ["merge-base", "--", base, "HEAD"]).trim();
  } catch {
    throw new Error(`--diff: ${base} and HEAD have no common commit here. In CI, a shallow clone causes this; fetch the whole history (fetch-depth: 0).`);
  }
  const diff = new Diff(base, real(root2));
  diff.addPatch(git(root2, [
    "diff",
    "--unified=0",
    "--no-color",
    "--no-ext-diff",
    "--no-textconv",
    "--no-relative",
    "--find-renames",
    "--src-prefix=a/",
    "--dst-prefix=b/",
    from
  ]));
  const changes = git(root2, ["diff", "--name-status", "--no-renames", "--no-relative", "-z", from]).split("\0");
  for (let index = 0; index + 1 < changes.length; index += 2) {
    const path = changes[index + 1];
    diff.addBefore(path, () => {
      if (changes[index] === "A")
        return void 0;
      return git(root2, ["cat-file", "blob", `${from}:${path}`]);
    });
  }
  const untracked = git(root2, ["ls-files", "--others", "--exclude-standard", "-z", "--full-name"]);
  for (const path of untracked.split("\0")) {
    if (!path)
      continue;
    diff.addNewFile(path);
    diff.addBefore(path, () => void 0);
  }
  return diff;
}
function coveredBy(diff, sources) {
  const places = sources.map(real);
  return diff.changed().filter((file) => places.some((place) => isIn(file, place)));
}
function invisibleTo(diff, files) {
  return files.filter((file) => {
    const path = real(file);
    if (!isIn(path, diff.root))
      return true;
    try {
      git(diff.root, ["check-ignore", "--quiet", "--", path]);
      return true;
    } catch {
      return false;
    }
  });
}
function changedNames(before, after) {
  const changed = /* @__PURE__ */ new Set();
  for (const [theme, layer] of after) {
    const old = before.get(theme);
    for (const name of /* @__PURE__ */ new Set([...layer.keys(), ...old?.keys() ?? []])) {
      if (layer.get(name)?.value !== old?.get(name)?.value)
        changed.add(name);
    }
  }
  return changed;
}
var WRITTEN_IN = /* @__PURE__ */ new Set(["off-scale", "raw-color"]);
var key = ({ rule: rule2, severity, property, value, file, line }) => (value === void 0 ? [rule2, severity, property] : [property, value, file, line]).join("\0");
function onlyChanged(report, diff, after, before) {
  const changed = before ? changedNames(before.layers, after) : /* @__PURE__ */ new Set();
  const already = new Set(before?.findings.map(key));
  const findings = report.findings.flatMap((finding) => {
    const isToken = finding.value === void 0;
    if (isToken && before ? changed.has(finding.property) : diff.touches(finding))
      return [finding];
    if (!before || WRITTEN_IN.has(finding.rule) || already.has(key(finding)))
      return [];
    const rests = [
      ...finding.chain,
      ...finding.pairedWith,
      ...finding.token ? [finding.token] : [],
      ...finding.suggestions
    ];
    const because = [...new Set(rests)].filter((name) => changed.has(name) || before.removed.has(name));
    return [{ ...finding, because }];
  });
  return {
    ...report,
    findings,
    diff: {
      base: diff.base,
      elsewhere: report.findings.length - findings.length,
      untracked: [],
      files: []
    }
  };
}

// packages/core/dist/check.js
var import_node_path14 = require("node:path");
var import_node_fs8 = require("node:fs");

// packages/core/dist/css-vars.js
var import_node_path5 = require("node:path");

// node_modules/postcss/lib/postcss.mjs
var import_postcss = __toESM(require_postcss(), 1);
var postcss_default = import_postcss.default;
var stringify = import_postcss.default.stringify;
var fromJSON = import_postcss.default.fromJSON;
var plugin = import_postcss.default.plugin;
var parse = import_postcss.default.parse;
var list = import_postcss.default.list;
var document = import_postcss.default.document;
var comment = import_postcss.default.comment;
var atRule = import_postcss.default.atRule;
var rule = import_postcss.default.rule;
var decl = import_postcss.default.decl;
var root = import_postcss.default.root;
var CssSyntaxError = import_postcss.default.CssSyntaxError;
var Declaration = import_postcss.default.Declaration;
var Container = import_postcss.default.Container;
var Processor = import_postcss.default.Processor;
var Document = import_postcss.default.Document;
var Comment = import_postcss.default.Comment;
var Warning = import_postcss.default.Warning;
var AtRule = import_postcss.default.AtRule;
var Result = import_postcss.default.Result;
var Input = import_postcss.default.Input;
var Rule = import_postcss.default.Rule;
var Root = import_postcss.default.Root;
var Node = import_postcss.default.Node;

// packages/core/dist/styles.js
var import_node_fs3 = require("node:fs");
var import_node_path3 = require("node:path");
var SIZE_PROPS = "p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|rowGap|columnGap|fz|size|radius|spacing|lh|h|w|miw|maw|mih|mah|gutter|verticalSpacing|horizontalSpacing";
var STEP_PROP = new RegExp(`\\b(?:${SIZE_PROPS})\\s*=\\s*\\{?\\s*["'\`](?:xs|sm|md|lg|xl)["'\`]`, "g");
var NUMBER_PROP = new RegExp(`\\b(?:${SIZE_PROPS})\\s*=\\s*\\{\\s*(?:-?\\d|r?em\\()`, "g");
var SPACE_PROPS = "p|px|py|pt|pb|pl|pr|ps|pe|m|mx|my|mt|mb|ml|mr|ms|me|gap|rowGap|columnGap|spacing|gutter|verticalSpacing|horizontalSpacing";
var A_STEP = `\\s*=\\s*\\{?\\s*["'\`]([a-z\\d]+)["'\`]`;
var STEP_USES = [
  [new RegExp(`\\b(?:${SPACE_PROPS})${A_STEP}`, "g"), "space"],
  [new RegExp(`\\bradius${A_STEP}`, "g"), "radius"],
  [new RegExp(`\\b(?:fz|fontSize)${A_STEP}`, "g"), "fontSize"],
  [new RegExp(`<(?:Text|Title|Anchor|Code|Highlight|Blockquote|List|Mark)\\b[^>]*\\bsize${A_STEP}`, "g"), "fontSize"],
  [/\btheme\.spacing\.([a-z\d]+)\b/g, "space"],
  [/\btheme\.radius\.([a-z\d]+)\b/g, "radius"],
  [/\btheme\.fontSizes\.([a-z\d]+)\b/g, "fontSize"]
];
var STYLE_NUMBER = /\b(?:padding|margin|gap|fontSize|borderRadius|lineHeight|(?:padding|margin)(?:Top|Bottom|Left|Right|Inline|Block))\s*:\s*["'`]?-?\d/g;
var SCRIPT = /* @__PURE__ */ new Set([".js", ".jsx", ".mjs", ".ts", ".tsx", ".mts"]);
var MARKUP = /* @__PURE__ */ new Set([".html", ".vue", ".svelte", ".astro"]);
var TAILWIND = "color font text spacing radius shadow ease animate container tracking leading blur default tw".split(" ").map((name) => `--${name}${name === "spacing" ? "" : "-"}`);
var NAMES_ONLY = /* @__PURE__ */ new Set([".scss", ".sass", ".less", ".styl", ".pcss", ".postcss"]);
var SKIPPED_DIRECTORIES = /* @__PURE__ */ new Set(["__tests__", "__mocks__", "__fixtures__", "node_modules", "dist", "build", "coverage", ".git"]);
var isStyleFile = (name) => {
  const extension = (0, import_node_path3.extname)(name);
  if (/\.(?:spec|test|stories|story)\.|\.d\.ts$/.test(name))
    return false;
  return extension === ".css" || NAMES_ONLY.has(extension) || SCRIPT.has(extension) || MARKUP.has(extension);
};
function expand(paths) {
  const files = paths.flatMap((given) => {
    const path = (0, import_node_path3.resolve)(given);
    if (!(0, import_node_fs3.existsSync)(path))
      throw new Error(`Style file not found: ${path}`);
    if (!(0, import_node_fs3.statSync)(path).isDirectory())
      return [path];
    return (0, import_node_fs3.readdirSync)(path, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap((entry) => {
      const child = (0, import_node_path3.join)(path, entry.name);
      if (entry.isDirectory())
        return SKIPPED_DIRECTORIES.has(entry.name) ? [] : expand([child]);
      return isStyleFile(entry.name) ? [child] : [];
    });
  });
  return [...new Set(files)];
}
var blank = (text2) => text2.replace(/[^\n]/g, " ");
function closing(text2, open) {
  const pairs = { "{": "}", "(": ")", "[": "]" };
  const stack = [];
  for (let index = open; index < text2.length; index++) {
    const char = text2[index];
    if (char === '"' || char === "'" || char === "`") {
      for (index++; index < text2.length && text2[index] !== char; index++) {
        if (text2[index] === "\\")
          index++;
        else if (char === "`" && text2.startsWith("${", index))
          index = closing(text2, index + 1) - 1;
      }
    } else if (pairs[char])
      stack.push(pairs[char]);
    else if (char === stack.at(-1)) {
      stack.pop();
      if (stack.length === 0)
        return index + 1;
    }
  }
  return text2.length;
}
var withoutComments = (text2) => text2.replace(/(?<=^|\s)\/\*[\s\S]*?\*\//g, blank).replace(/(?<=^|\s)\/\/.*$/gm, blank);
function cssTemplates(text2) {
  const found = [];
  for (const match of text2.matchAll(/(?<![\w$.])css`/g)) {
    const start = match.index + match[0].length;
    let css = "";
    let index = start;
    while (index < text2.length && text2[index] !== "`") {
      if (text2.startsWith("${", index)) {
        const end = closing(text2, index + 1);
        css += `/*${blank(text2.slice(index + 2, end - 2))}*/`.slice(0, end - index);
        index = end;
      } else {
        const length = text2[index] === "\\" ? 2 : 1;
        css += text2.slice(index, index + length);
        index += length;
      }
    }
    found.push({ css, offset: start });
  }
  return found;
}
function disabledLines(css) {
  if (!css.includes("stylelint-disable"))
    return () => false;
  const lines = css.split("\n");
  const off = /* @__PURE__ */ new Set();
  let on = true;
  lines.forEach((text2, at2) => {
    const [, kind] = text2.match(/stylelint-(disable-next-line|disable-line|disable|enable)\b/) ?? [];
    if (kind === "disable-next-line") {
      let next = at2;
      while (next < lines.length - 1 && !lines[next].includes("*/"))
        next++;
      off.add(next + 2);
    } else if (kind === "disable-line")
      off.add(at2 + 1);
    else if (kind === "disable")
      on = false;
    else if (kind === "enable")
      on = true;
    if (!on)
      off.add(at2 + 1);
  });
  return (line) => off.has(line);
}
var parses = (css) => {
  try {
    postcss_default.parse(css);
    return true;
  } catch {
    return false;
  }
};
function cssIn(file, text2) {
  const extension = (0, import_node_path3.extname)(file);
  const parts = SCRIPT.has(extension) ? (
    // A template that isn't CSS after all is left out, so it can't stop the file's tokens being read.
    cssTemplates(withoutComments(text2)).filter(({ css }) => parses(css))
  ) : [...text2.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((block) => ({
    css: block[1],
    offset: block.index + block[0].indexOf(">") + 1
  }));
  let out = "";
  for (const { css, offset } of parts)
    out += blank(text2.slice(out.length, offset)) + css;
  return out;
}
function withoutCss(file, text2) {
  if (SCRIPT.has((0, import_node_path3.extname)(file))) {
    let out = text2;
    for (const { css, offset } of cssTemplates(text2))
      out = out.slice(0, offset) + blank(css) + out.slice(offset + css.length);
    return out;
  }
  return text2.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, blank);
}
var kebab = (name) => name.startsWith("--") ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
var UNITLESS = /^(?:opacity|z-index|font-weight|line-height|flex|flex-grow|flex-shrink|order|zoom)$/;
function jsxStyles(text2) {
  const found = [];
  for (const match of text2.matchAll(/\bstyle=\{\s*\{/g)) {
    const open = match.index + match[0].length - 1;
    const body = text2.slice(open + 1, closing(text2, open) - 1);
    const pair = /(?:^|[,{\n])\s*(?:(['"])([\w-]+)\1|(\w+))\s*:\s*(?:(['"])([^'"\n]*)\4|(-?[\d.]+))\s*(?=,|$|\n)/g;
    const inline = [];
    for (const entry of body.matchAll(pair)) {
      const property = kebab(entry[2] ?? entry[3]);
      const number = entry[6];
      const unit2 = number && number !== "0" && !UNITLESS.test(property) ? "px" : "";
      const leading = entry[0].match(/^[,{\s]*/)[0].length;
      inline.push({ property, value: entry[5] ?? `${number}${unit2}` });
      found.push({
        property,
        value: entry[5] ?? `${number}${unit2}`,
        offset: open + 1 + entry.index + leading,
        inline
      });
    }
  }
  return found;
}
function readText(file, text2, styles) {
  const lineAt = (offset) => text2.slice(0, offset).split("\n").length;
  const reads = new Set([...text2.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]));
  const isCode = SCRIPT.has((0, import_node_path3.extname)(file)) || MARKUP.has((0, import_node_path3.extname)(file));
  const count2 = (pattern) => isCode ? (text2.match(pattern) ?? []).length : 0;
  const uses = /* @__PURE__ */ new Map();
  const use = (key2) => void uses.set(key2, (uses.get(key2) ?? 0) + 1);
  for (const match of text2.matchAll(/var\(\s*(--[\w-]+)/g))
    use(match[1]);
  if (isCode)
    for (const [pattern, scale] of STEP_USES)
      for (const match of text2.matchAll(pattern))
        use(`${scale} ${match[1]}`);
  (styles.mentions ??= /* @__PURE__ */ new Map()).set(file, { reads, steps: count2(STEP_PROP), numbers: count2(NUMBER_PROP) + count2(STYLE_NUMBER), uses });
  const known = /* @__PURE__ */ new Map();
  const setIn = (rule2) => {
    if (!known.has(rule2)) {
      const names = (rule2?.nodes ?? []).flatMap((node) => node.type === "decl" && node.prop.startsWith("--") ? [node.prop] : []);
      known.set(rule2, names);
    }
    return known.get(rule2);
  };
  const siblings = /* @__PURE__ */ new Map();
  const besides = (rule2) => {
    if (!siblings.has(rule2)) {
      siblings.set(rule2, (rule2?.nodes ?? []).flatMap((node) => node.type === "decl" ? [{ property: node.prop.toLowerCase(), value: node.value.trim() }] : []));
    }
    return siblings.get(rule2);
  };
  const readCss = (css, offset, inline = false) => {
    const firstLine = lineAt(offset) - 1;
    let root2;
    try {
      root2 = postcss_default.parse(css);
    } catch (error) {
      const { line = 1, reason = String(error) } = error;
      styles.unreadable.push({ file, line: firstLine + line, reason });
      return;
    }
    root2.walkAtRules("import", (rule2) => {
      if (/^['"]tailwindcss\b/.test(rule2.params))
        for (const prefix of TAILWIND)
          styles.prefixes.add(prefix);
    });
    root2.walkAtRules(/^(?:property|mixin|include|apply)$/, (rule2) => {
      for (const name of namesIn(rule2))
        styles.declared.add(name);
    });
    root2.walkRules((rule2) => {
      for (const [name] of rule2.selector.matchAll(/(?<![\w-])--[\w-]+/g))
        styles.declared.add(name);
    });
    const letBe = disabledLines(css);
    root2.walkDecls((declaration) => {
      if (declaration.prop.startsWith("--"))
        styles.declared.add(declaration.prop);
      const context = [];
      const within = [];
      let parent = declaration.parent;
      while (parent && parent.type !== "root") {
        if (parent.type === "atrule") {
          const { name, params } = parent;
          context.push(`${name} ${params}`.trim());
        } else if (parent.type === "rule")
          within.unshift(parent.selector);
        parent = parent.parent;
      }
      const rule2 = declaration.parent?.type === "rule" ? declaration.parent : void 0;
      styles.declarations.push({
        property: declaration.prop.startsWith("--") ? declaration.prop : declaration.prop.toLowerCase(),
        value: declaration.value.trim(),
        file,
        line: firstLine + (inline ? 1 : declaration.source?.start?.line ?? 1),
        endLine: firstLine + (inline ? 1 : declaration.source?.end?.line ?? 1),
        context,
        selectors: rule2?.selectors ?? [],
        within,
        onlyCustom: !!declaration.parent?.every((node) => node.type !== "decl" || node.prop.startsWith("--") || node.prop === "color-scheme"),
        sets: setIn(declaration.parent),
        siblings: besides(declaration.parent),
        disabled: letBe(declaration.source?.start?.line ?? 1)
      });
    });
  };
  const declareInStrings = (code) => {
    for (const match of code.matchAll(/[`'"][^`'"\n]*?[`'"]/g)) {
      for (const [, name] of match[0].matchAll(/(?<![\w-])(--[\w-]+)\s*:/g))
        styles.declared.add(name);
    }
  };
  const extension = (0, import_node_path3.extname)(file);
  if (NAMES_ONLY.has(extension)) {
    for (const [, name] of text2.matchAll(/(?<![\w-])(--[\w-]+)\s*:/g))
      styles.declared.add(name);
    return;
  }
  if (extension !== ".css")
    styles.scripts = true;
  for (const match of text2.matchAll(/var\(\s*(--[\w-]+)\s*,/g))
    styles.optional.add(match[1]);
  if (extension === ".css") {
    readCss(text2, 0);
  } else if (SCRIPT.has(extension)) {
    for (const match of text2.matchAll(/@cssprop(?:erty)?\s+(?:\{[^}]*\}\s*)?\[?(--[\w-]+)/g))
      styles.declared.add(match[1]);
    const code = withoutComments(text2);
    for (const match of code.matchAll(/(['"`])(--[\w-]+)\1/g))
      styles.declared.add(match[2]);
    for (const match of code.matchAll(/var\((--[\w-]*-)\$\{/g))
      styles.readPrefixes.add(match[1]);
    for (const match of code.matchAll(/(?<!var\()(--[\w-]*-)\$\{|(['"])(--[\w-]*-)\2\s*\+/g)) {
      styles.prefixes.add(match[1] ?? match[3]);
    }
    declareInStrings(code);
    for (const { css, offset } of cssTemplates(code))
      readCss(css, offset);
    for (const { property, value, offset, inline } of jsxStyles(code)) {
      if (property.startsWith("--"))
        styles.declared.add(property);
      const line = lineAt(offset);
      styles.declarations.push({ property, value, file, line, endLine: line, context: [], selectors: [], within: [], onlyCustom: false, sets: [], siblings: [], inline, disabled: false });
    }
  } else {
    const markup = text2.replace(/<!--[\s\S]*?-->/g, blank);
    for (const block of markup.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)) {
      const offset = block.index + block[0].indexOf(">") + 1;
      if (/\blang=["'](?!css|postcss)/.test(block[1])) {
        styles.unreadable.push({ file, line: lineAt(offset), reason: "only plain CSS is read" });
      } else
        readCss(block[2], offset);
    }
    const outside = markup.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, blank).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, blank);
    for (const match of outside.matchAll(/(?<![:\w.[-])style=(["'])([^"'{}]*)\1/g)) {
      readCss(match[2], match.index + match[0].indexOf(match[1]) + 1, true);
    }
    for (const match of markup.matchAll(/(['"`])(--[\w-]+)\1/g))
      styles.declared.add(match[2]);
    declareInStrings(markup);
    for (const match of markup.matchAll(/define:vars=\{\{([\s\S]*?)\}\}/g)) {
      for (const [, quoted, plain3] of match[1].matchAll(/(?:^|,)\s*(?:['"]([\w-]+)['"]|(\w+))\s*(?=[:,]|$)/g)) {
        styles.declared.add(`--${quoted ?? plain3}`);
      }
    }
    for (const [, name] of markup.matchAll(/\s(?:style:)?(--[\w-]+)=/g))
      styles.declared.add(name);
  }
}
var empty = () => ({
  declarations: [],
  alongside: [],
  declared: /* @__PURE__ */ new Set(),
  prefixes: /* @__PURE__ */ new Set(),
  readPrefixes: /* @__PURE__ */ new Set(),
  optional: /* @__PURE__ */ new Set(),
  scripts: false,
  unreadable: [],
  mentions: /* @__PURE__ */ new Map()
});
function readStyles(paths) {
  const styles = empty();
  for (const file of expand(paths))
    readText(file, (0, import_node_fs3.readFileSync)(file, "utf8"), styles);
  return styles;
}

// packages/core/dist/mantine.js
var import_node_path4 = require("node:path");

// node_modules/jsonc-parser/lib/esm/impl/scanner.js
function createScanner(text2, ignoreTrivia = false) {
  const len = text2.length;
  let pos = 0, value = "", tokenOffset = 0, token = 16, lineNumber = 0, lineStartOffset = 0, tokenLineStartOffset = 0, prevTokenLineStartOffset = 0, scanError = 0;
  function scanHexDigits(count2, exact) {
    let digits = 0;
    let value2 = 0;
    while (digits < count2 || !exact) {
      let ch = text2.charCodeAt(pos);
      if (ch >= 48 && ch <= 57) {
        value2 = value2 * 16 + ch - 48;
      } else if (ch >= 65 && ch <= 70) {
        value2 = value2 * 16 + ch - 65 + 10;
      } else if (ch >= 97 && ch <= 102) {
        value2 = value2 * 16 + ch - 97 + 10;
      } else {
        break;
      }
      pos++;
      digits++;
    }
    if (digits < count2) {
      value2 = -1;
    }
    return value2;
  }
  function setPosition(newPosition) {
    pos = newPosition;
    value = "";
    tokenOffset = 0;
    token = 16;
    scanError = 0;
  }
  function scanNumber() {
    let start = pos;
    if (text2.charCodeAt(pos) === 48) {
      pos++;
    } else {
      pos++;
      while (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        pos++;
      }
    }
    if (pos < text2.length && text2.charCodeAt(pos) === 46) {
      pos++;
      if (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        pos++;
        while (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
          pos++;
        }
      } else {
        scanError = 3;
        return text2.substring(start, pos);
      }
    }
    let end = pos;
    if (pos < text2.length && (text2.charCodeAt(pos) === 69 || text2.charCodeAt(pos) === 101)) {
      pos++;
      if (pos < text2.length && text2.charCodeAt(pos) === 43 || text2.charCodeAt(pos) === 45) {
        pos++;
      }
      if (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
        pos++;
        while (pos < text2.length && isDigit(text2.charCodeAt(pos))) {
          pos++;
        }
        end = pos;
      } else {
        scanError = 3;
      }
    }
    return text2.substring(start, end);
  }
  function scanString() {
    let result = "", start = pos;
    while (true) {
      if (pos >= len) {
        result += text2.substring(start, pos);
        scanError = 2;
        break;
      }
      const ch = text2.charCodeAt(pos);
      if (ch === 34) {
        result += text2.substring(start, pos);
        pos++;
        break;
      }
      if (ch === 92) {
        result += text2.substring(start, pos);
        pos++;
        if (pos >= len) {
          scanError = 2;
          break;
        }
        const ch2 = text2.charCodeAt(pos++);
        switch (ch2) {
          case 34:
            result += '"';
            break;
          case 92:
            result += "\\";
            break;
          case 47:
            result += "/";
            break;
          case 98:
            result += "\b";
            break;
          case 102:
            result += "\f";
            break;
          case 110:
            result += "\n";
            break;
          case 114:
            result += "\r";
            break;
          case 116:
            result += "	";
            break;
          case 117:
            const ch3 = scanHexDigits(4, true);
            if (ch3 >= 0) {
              result += String.fromCharCode(ch3);
            } else {
              scanError = 4;
            }
            break;
          default:
            scanError = 5;
        }
        start = pos;
        continue;
      }
      if (ch >= 0 && ch <= 31) {
        if (isLineBreak(ch)) {
          result += text2.substring(start, pos);
          scanError = 2;
          break;
        } else {
          scanError = 6;
        }
      }
      pos++;
    }
    return result;
  }
  function scanNext() {
    value = "";
    scanError = 0;
    tokenOffset = pos;
    lineStartOffset = lineNumber;
    prevTokenLineStartOffset = tokenLineStartOffset;
    if (pos >= len) {
      tokenOffset = len;
      return token = 17;
    }
    let code = text2.charCodeAt(pos);
    if (isWhiteSpace(code)) {
      do {
        pos++;
        value += String.fromCharCode(code);
        code = text2.charCodeAt(pos);
      } while (isWhiteSpace(code));
      return token = 15;
    }
    if (isLineBreak(code)) {
      pos++;
      value += String.fromCharCode(code);
      if (code === 13 && text2.charCodeAt(pos) === 10) {
        pos++;
        value += "\n";
      }
      lineNumber++;
      tokenLineStartOffset = pos;
      return token = 14;
    }
    switch (code) {
      // tokens: []{}:,
      case 123:
        pos++;
        return token = 1;
      case 125:
        pos++;
        return token = 2;
      case 91:
        pos++;
        return token = 3;
      case 93:
        pos++;
        return token = 4;
      case 58:
        pos++;
        return token = 6;
      case 44:
        pos++;
        return token = 5;
      // strings
      case 34:
        pos++;
        value = scanString();
        return token = 10;
      // comments
      case 47:
        const start = pos - 1;
        if (text2.charCodeAt(pos + 1) === 47) {
          pos += 2;
          while (pos < len) {
            if (isLineBreak(text2.charCodeAt(pos))) {
              break;
            }
            pos++;
          }
          value = text2.substring(start, pos);
          return token = 12;
        }
        if (text2.charCodeAt(pos + 1) === 42) {
          pos += 2;
          const safeLength = len - 1;
          let commentClosed = false;
          while (pos < safeLength) {
            const ch = text2.charCodeAt(pos);
            if (ch === 42 && text2.charCodeAt(pos + 1) === 47) {
              pos += 2;
              commentClosed = true;
              break;
            }
            pos++;
            if (isLineBreak(ch)) {
              if (ch === 13 && text2.charCodeAt(pos) === 10) {
                pos++;
              }
              lineNumber++;
              tokenLineStartOffset = pos;
            }
          }
          if (!commentClosed) {
            pos++;
            scanError = 1;
          }
          value = text2.substring(start, pos);
          return token = 13;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
      // numbers
      case 45:
        value += String.fromCharCode(code);
        pos++;
        if (pos === len || !isDigit(text2.charCodeAt(pos))) {
          return token = 16;
        }
      // found a minus, followed by a number so
      // we fall through to proceed with scanning
      // numbers
      case 48:
      case 49:
      case 50:
      case 51:
      case 52:
      case 53:
      case 54:
      case 55:
      case 56:
      case 57:
        value += scanNumber();
        return token = 11;
      // literals and unknown symbols
      default:
        while (pos < len && isUnknownContentCharacter(code)) {
          pos++;
          code = text2.charCodeAt(pos);
        }
        if (tokenOffset !== pos) {
          value = text2.substring(tokenOffset, pos);
          switch (value) {
            case "true":
              return token = 8;
            case "false":
              return token = 9;
            case "null":
              return token = 7;
          }
          return token = 16;
        }
        value += String.fromCharCode(code);
        pos++;
        return token = 16;
    }
  }
  function isUnknownContentCharacter(code) {
    if (isWhiteSpace(code) || isLineBreak(code)) {
      return false;
    }
    switch (code) {
      case 125:
      case 93:
      case 123:
      case 91:
      case 34:
      case 58:
      case 44:
      case 47:
        return false;
    }
    return true;
  }
  function scanNextNonTrivia() {
    let result;
    do {
      result = scanNext();
    } while (result >= 12 && result <= 15);
    return result;
  }
  return {
    setPosition,
    getPosition: () => pos,
    scan: ignoreTrivia ? scanNextNonTrivia : scanNext,
    getToken: () => token,
    getTokenValue: () => value,
    getTokenOffset: () => tokenOffset,
    getTokenLength: () => pos - tokenOffset,
    getTokenStartLine: () => lineStartOffset,
    getTokenStartCharacter: () => tokenOffset - prevTokenLineStartOffset,
    getTokenError: () => scanError
  };
}
function isWhiteSpace(ch) {
  return ch === 32 || ch === 9;
}
function isLineBreak(ch) {
  return ch === 10 || ch === 13;
}
function isDigit(ch) {
  return ch >= 48 && ch <= 57;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["lineFeed"] = 10] = "lineFeed";
  CharacterCodes2[CharacterCodes2["carriageReturn"] = 13] = "carriageReturn";
  CharacterCodes2[CharacterCodes2["space"] = 32] = "space";
  CharacterCodes2[CharacterCodes2["_0"] = 48] = "_0";
  CharacterCodes2[CharacterCodes2["_1"] = 49] = "_1";
  CharacterCodes2[CharacterCodes2["_2"] = 50] = "_2";
  CharacterCodes2[CharacterCodes2["_3"] = 51] = "_3";
  CharacterCodes2[CharacterCodes2["_4"] = 52] = "_4";
  CharacterCodes2[CharacterCodes2["_5"] = 53] = "_5";
  CharacterCodes2[CharacterCodes2["_6"] = 54] = "_6";
  CharacterCodes2[CharacterCodes2["_7"] = 55] = "_7";
  CharacterCodes2[CharacterCodes2["_8"] = 56] = "_8";
  CharacterCodes2[CharacterCodes2["_9"] = 57] = "_9";
  CharacterCodes2[CharacterCodes2["a"] = 97] = "a";
  CharacterCodes2[CharacterCodes2["b"] = 98] = "b";
  CharacterCodes2[CharacterCodes2["c"] = 99] = "c";
  CharacterCodes2[CharacterCodes2["d"] = 100] = "d";
  CharacterCodes2[CharacterCodes2["e"] = 101] = "e";
  CharacterCodes2[CharacterCodes2["f"] = 102] = "f";
  CharacterCodes2[CharacterCodes2["g"] = 103] = "g";
  CharacterCodes2[CharacterCodes2["h"] = 104] = "h";
  CharacterCodes2[CharacterCodes2["i"] = 105] = "i";
  CharacterCodes2[CharacterCodes2["j"] = 106] = "j";
  CharacterCodes2[CharacterCodes2["k"] = 107] = "k";
  CharacterCodes2[CharacterCodes2["l"] = 108] = "l";
  CharacterCodes2[CharacterCodes2["m"] = 109] = "m";
  CharacterCodes2[CharacterCodes2["n"] = 110] = "n";
  CharacterCodes2[CharacterCodes2["o"] = 111] = "o";
  CharacterCodes2[CharacterCodes2["p"] = 112] = "p";
  CharacterCodes2[CharacterCodes2["q"] = 113] = "q";
  CharacterCodes2[CharacterCodes2["r"] = 114] = "r";
  CharacterCodes2[CharacterCodes2["s"] = 115] = "s";
  CharacterCodes2[CharacterCodes2["t"] = 116] = "t";
  CharacterCodes2[CharacterCodes2["u"] = 117] = "u";
  CharacterCodes2[CharacterCodes2["v"] = 118] = "v";
  CharacterCodes2[CharacterCodes2["w"] = 119] = "w";
  CharacterCodes2[CharacterCodes2["x"] = 120] = "x";
  CharacterCodes2[CharacterCodes2["y"] = 121] = "y";
  CharacterCodes2[CharacterCodes2["z"] = 122] = "z";
  CharacterCodes2[CharacterCodes2["A"] = 65] = "A";
  CharacterCodes2[CharacterCodes2["B"] = 66] = "B";
  CharacterCodes2[CharacterCodes2["C"] = 67] = "C";
  CharacterCodes2[CharacterCodes2["D"] = 68] = "D";
  CharacterCodes2[CharacterCodes2["E"] = 69] = "E";
  CharacterCodes2[CharacterCodes2["F"] = 70] = "F";
  CharacterCodes2[CharacterCodes2["G"] = 71] = "G";
  CharacterCodes2[CharacterCodes2["H"] = 72] = "H";
  CharacterCodes2[CharacterCodes2["I"] = 73] = "I";
  CharacterCodes2[CharacterCodes2["J"] = 74] = "J";
  CharacterCodes2[CharacterCodes2["K"] = 75] = "K";
  CharacterCodes2[CharacterCodes2["L"] = 76] = "L";
  CharacterCodes2[CharacterCodes2["M"] = 77] = "M";
  CharacterCodes2[CharacterCodes2["N"] = 78] = "N";
  CharacterCodes2[CharacterCodes2["O"] = 79] = "O";
  CharacterCodes2[CharacterCodes2["P"] = 80] = "P";
  CharacterCodes2[CharacterCodes2["Q"] = 81] = "Q";
  CharacterCodes2[CharacterCodes2["R"] = 82] = "R";
  CharacterCodes2[CharacterCodes2["S"] = 83] = "S";
  CharacterCodes2[CharacterCodes2["T"] = 84] = "T";
  CharacterCodes2[CharacterCodes2["U"] = 85] = "U";
  CharacterCodes2[CharacterCodes2["V"] = 86] = "V";
  CharacterCodes2[CharacterCodes2["W"] = 87] = "W";
  CharacterCodes2[CharacterCodes2["X"] = 88] = "X";
  CharacterCodes2[CharacterCodes2["Y"] = 89] = "Y";
  CharacterCodes2[CharacterCodes2["Z"] = 90] = "Z";
  CharacterCodes2[CharacterCodes2["asterisk"] = 42] = "asterisk";
  CharacterCodes2[CharacterCodes2["backslash"] = 92] = "backslash";
  CharacterCodes2[CharacterCodes2["closeBrace"] = 125] = "closeBrace";
  CharacterCodes2[CharacterCodes2["closeBracket"] = 93] = "closeBracket";
  CharacterCodes2[CharacterCodes2["colon"] = 58] = "colon";
  CharacterCodes2[CharacterCodes2["comma"] = 44] = "comma";
  CharacterCodes2[CharacterCodes2["dot"] = 46] = "dot";
  CharacterCodes2[CharacterCodes2["doubleQuote"] = 34] = "doubleQuote";
  CharacterCodes2[CharacterCodes2["minus"] = 45] = "minus";
  CharacterCodes2[CharacterCodes2["openBrace"] = 123] = "openBrace";
  CharacterCodes2[CharacterCodes2["openBracket"] = 91] = "openBracket";
  CharacterCodes2[CharacterCodes2["plus"] = 43] = "plus";
  CharacterCodes2[CharacterCodes2["slash"] = 47] = "slash";
  CharacterCodes2[CharacterCodes2["formFeed"] = 12] = "formFeed";
  CharacterCodes2[CharacterCodes2["tab"] = 9] = "tab";
})(CharacterCodes || (CharacterCodes = {}));

// node_modules/jsonc-parser/lib/esm/impl/string-intern.js
var cachedSpaces = new Array(20).fill(0).map((_, index) => {
  return " ".repeat(index);
});
var maxCachedValues = 200;
var cachedBreakLinesWithSpaces = {
  " ": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + " ".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + " ".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + " ".repeat(index);
    })
  },
  "	": {
    "\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\n" + "	".repeat(index);
    }),
    "\r": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r" + "	".repeat(index);
    }),
    "\r\n": new Array(maxCachedValues).fill(0).map((_, index) => {
      return "\r\n" + "	".repeat(index);
    })
  }
};

// node_modules/jsonc-parser/lib/esm/impl/parser.js
var ParseOptions;
(function(ParseOptions2) {
  ParseOptions2.DEFAULT = {
    allowTrailingComma: false
  };
})(ParseOptions || (ParseOptions = {}));
function parse2(text2, errors = [], options = ParseOptions.DEFAULT) {
  let currentProperty = null;
  let currentParent = [];
  const previousParents = [];
  function onValue(value) {
    if (Array.isArray(currentParent)) {
      currentParent.push(value);
    } else if (currentProperty !== null) {
      currentParent[currentProperty] = value;
    }
  }
  const visitor = {
    onObjectBegin: () => {
      const object = {};
      onValue(object);
      previousParents.push(currentParent);
      currentParent = object;
      currentProperty = null;
    },
    onObjectProperty: (name) => {
      currentProperty = name;
    },
    onObjectEnd: () => {
      currentParent = previousParents.pop();
    },
    onArrayBegin: () => {
      const array = [];
      onValue(array);
      previousParents.push(currentParent);
      currentParent = array;
      currentProperty = null;
    },
    onArrayEnd: () => {
      currentParent = previousParents.pop();
    },
    onLiteralValue: onValue,
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text2, visitor, options);
  return currentParent[0];
}
function parseTree(text2, errors = [], options = ParseOptions.DEFAULT) {
  let currentParent = { type: "array", offset: -1, length: -1, children: [], parent: void 0 };
  function ensurePropertyComplete(endOffset) {
    if (currentParent.type === "property") {
      currentParent.length = endOffset - currentParent.offset;
      currentParent = currentParent.parent;
    }
  }
  function onValue(valueNode) {
    currentParent.children.push(valueNode);
    return valueNode;
  }
  const visitor = {
    onObjectBegin: (offset) => {
      currentParent = onValue({ type: "object", offset, length: -1, parent: currentParent, children: [] });
    },
    onObjectProperty: (name, offset, length) => {
      currentParent = onValue({ type: "property", offset, length: -1, parent: currentParent, children: [] });
      currentParent.children.push({ type: "string", value: name, offset, length, parent: currentParent });
    },
    onObjectEnd: (offset, length) => {
      ensurePropertyComplete(offset + length);
      currentParent.length = offset + length - currentParent.offset;
      currentParent = currentParent.parent;
      ensurePropertyComplete(offset + length);
    },
    onArrayBegin: (offset, length) => {
      currentParent = onValue({ type: "array", offset, length: -1, parent: currentParent, children: [] });
    },
    onArrayEnd: (offset, length) => {
      currentParent.length = offset + length - currentParent.offset;
      currentParent = currentParent.parent;
      ensurePropertyComplete(offset + length);
    },
    onLiteralValue: (value, offset, length) => {
      onValue({ type: getNodeType(value), offset, length, parent: currentParent, value });
      ensurePropertyComplete(offset + length);
    },
    onSeparator: (sep8, offset, length) => {
      if (currentParent.type === "property") {
        if (sep8 === ":") {
          currentParent.colonOffset = offset;
        } else if (sep8 === ",") {
          ensurePropertyComplete(offset);
        }
      }
    },
    onError: (error, offset, length) => {
      errors.push({ error, offset, length });
    }
  };
  visit(text2, visitor, options);
  const result = currentParent.children[0];
  if (result) {
    delete result.parent;
  }
  return result;
}
function getNodeValue(node) {
  switch (node.type) {
    case "array":
      return node.children.map(getNodeValue);
    case "object":
      const obj = /* @__PURE__ */ Object.create(null);
      for (let prop of node.children) {
        const valueNode = prop.children[1];
        if (valueNode) {
          obj[prop.children[0].value] = getNodeValue(valueNode);
        }
      }
      return obj;
    case "null":
    case "string":
    case "number":
    case "boolean":
      return node.value;
    default:
      return void 0;
  }
}
function visit(text2, visitor, options = ParseOptions.DEFAULT) {
  const _scanner = createScanner(text2, false);
  const _jsonPath = [];
  let suppressedCallbacks = 0;
  function toNoArgVisit(visitFunction) {
    return visitFunction ? () => suppressedCallbacks === 0 && visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisit(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter()) : () => true;
  }
  function toOneArgVisitWithPath(visitFunction) {
    return visitFunction ? (arg) => suppressedCallbacks === 0 && visitFunction(arg, _scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice()) : () => true;
  }
  function toBeginVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks++;
      } else {
        let cbReturn = visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter(), () => _jsonPath.slice());
        if (cbReturn === false) {
          suppressedCallbacks = 1;
        }
      }
    } : () => true;
  }
  function toEndVisit(visitFunction) {
    return visitFunction ? () => {
      if (suppressedCallbacks > 0) {
        suppressedCallbacks--;
      }
      if (suppressedCallbacks === 0) {
        visitFunction(_scanner.getTokenOffset(), _scanner.getTokenLength(), _scanner.getTokenStartLine(), _scanner.getTokenStartCharacter());
      }
    } : () => true;
  }
  const onObjectBegin = toBeginVisit(visitor.onObjectBegin), onObjectProperty = toOneArgVisitWithPath(visitor.onObjectProperty), onObjectEnd = toEndVisit(visitor.onObjectEnd), onArrayBegin = toBeginVisit(visitor.onArrayBegin), onArrayEnd = toEndVisit(visitor.onArrayEnd), onLiteralValue = toOneArgVisitWithPath(visitor.onLiteralValue), onSeparator = toOneArgVisit(visitor.onSeparator), onComment = toNoArgVisit(visitor.onComment), onError = toOneArgVisit(visitor.onError);
  const disallowComments = options && options.disallowComments;
  const allowTrailingComma = options && options.allowTrailingComma;
  function scanNext() {
    while (true) {
      const token = _scanner.scan();
      switch (_scanner.getTokenError()) {
        case 4:
          handleError(
            14
            /* ParseErrorCode.InvalidUnicode */
          );
          break;
        case 5:
          handleError(
            15
            /* ParseErrorCode.InvalidEscapeCharacter */
          );
          break;
        case 3:
          handleError(
            13
            /* ParseErrorCode.UnexpectedEndOfNumber */
          );
          break;
        case 1:
          if (!disallowComments) {
            handleError(
              11
              /* ParseErrorCode.UnexpectedEndOfComment */
            );
          }
          break;
        case 2:
          handleError(
            12
            /* ParseErrorCode.UnexpectedEndOfString */
          );
          break;
        case 6:
          handleError(
            16
            /* ParseErrorCode.InvalidCharacter */
          );
          break;
      }
      switch (token) {
        case 12:
        case 13:
          if (disallowComments) {
            handleError(
              10
              /* ParseErrorCode.InvalidCommentToken */
            );
          } else {
            onComment();
          }
          break;
        case 16:
          handleError(
            1
            /* ParseErrorCode.InvalidSymbol */
          );
          break;
        case 15:
        case 14:
          break;
        default:
          return token;
      }
    }
  }
  function handleError(error, skipUntilAfter = [], skipUntil = []) {
    onError(error);
    if (skipUntilAfter.length + skipUntil.length > 0) {
      let token = _scanner.getToken();
      while (token !== 17) {
        if (skipUntilAfter.indexOf(token) !== -1) {
          scanNext();
          break;
        } else if (skipUntil.indexOf(token) !== -1) {
          break;
        }
        token = scanNext();
      }
    }
  }
  function parseString(isValue) {
    const value = _scanner.getTokenValue();
    if (isValue) {
      onLiteralValue(value);
    } else {
      onObjectProperty(value);
      _jsonPath.push(value);
    }
    scanNext();
    return true;
  }
  function parseLiteral() {
    switch (_scanner.getToken()) {
      case 11:
        const tokenValue = _scanner.getTokenValue();
        let value = Number(tokenValue);
        if (isNaN(value)) {
          handleError(
            2
            /* ParseErrorCode.InvalidNumberFormat */
          );
          value = 0;
        }
        onLiteralValue(value);
        break;
      case 7:
        onLiteralValue(null);
        break;
      case 8:
        onLiteralValue(true);
        break;
      case 9:
        onLiteralValue(false);
        break;
      default:
        return false;
    }
    scanNext();
    return true;
  }
  function parseProperty() {
    if (_scanner.getToken() !== 10) {
      handleError(3, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
      return false;
    }
    parseString(false);
    if (_scanner.getToken() === 6) {
      onSeparator(":");
      scanNext();
      if (!parseValue()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
    } else {
      handleError(5, [], [
        2,
        5
        /* SyntaxKind.CommaToken */
      ]);
    }
    _jsonPath.pop();
    return true;
  }
  function parseObject() {
    onObjectBegin();
    scanNext();
    let needsComma = false;
    while (_scanner.getToken() !== 2 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 2 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (!parseProperty()) {
        handleError(4, [], [
          2,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onObjectEnd();
    if (_scanner.getToken() !== 2) {
      handleError(7, [
        2
        /* SyntaxKind.CloseBraceToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseArray() {
    onArrayBegin();
    scanNext();
    let isFirstElement = true;
    let needsComma = false;
    while (_scanner.getToken() !== 4 && _scanner.getToken() !== 17) {
      if (_scanner.getToken() === 5) {
        if (!needsComma) {
          handleError(4, [], []);
        }
        onSeparator(",");
        scanNext();
        if (_scanner.getToken() === 4 && allowTrailingComma) {
          break;
        }
      } else if (needsComma) {
        handleError(6, [], []);
      }
      if (isFirstElement) {
        _jsonPath.push(0);
        isFirstElement = false;
      } else {
        _jsonPath[_jsonPath.length - 1]++;
      }
      if (!parseValue()) {
        handleError(4, [], [
          4,
          5
          /* SyntaxKind.CommaToken */
        ]);
      }
      needsComma = true;
    }
    onArrayEnd();
    if (!isFirstElement) {
      _jsonPath.pop();
    }
    if (_scanner.getToken() !== 4) {
      handleError(8, [
        4
        /* SyntaxKind.CloseBracketToken */
      ], []);
    } else {
      scanNext();
    }
    return true;
  }
  function parseValue() {
    switch (_scanner.getToken()) {
      case 3:
        return parseArray();
      case 1:
        return parseObject();
      case 10:
        return parseString(true);
      default:
        return parseLiteral();
    }
  }
  scanNext();
  if (_scanner.getToken() === 17) {
    if (options.allowEmptyContent) {
      return true;
    }
    handleError(4, [], []);
    return false;
  }
  if (!parseValue()) {
    handleError(4, [], []);
    return false;
  }
  if (_scanner.getToken() !== 17) {
    handleError(9, [], []);
  }
  return true;
}
function getNodeType(value) {
  switch (typeof value) {
    case "boolean":
      return "boolean";
    case "number":
      return "number";
    case "string":
      return "string";
    case "object": {
      if (!value) {
        return "null";
      } else if (Array.isArray(value)) {
        return "array";
      }
      return "object";
    }
    default:
      return "null";
  }
}

// node_modules/jsonc-parser/lib/esm/main.js
var ScanError;
(function(ScanError2) {
  ScanError2[ScanError2["None"] = 0] = "None";
  ScanError2[ScanError2["UnexpectedEndOfComment"] = 1] = "UnexpectedEndOfComment";
  ScanError2[ScanError2["UnexpectedEndOfString"] = 2] = "UnexpectedEndOfString";
  ScanError2[ScanError2["UnexpectedEndOfNumber"] = 3] = "UnexpectedEndOfNumber";
  ScanError2[ScanError2["InvalidUnicode"] = 4] = "InvalidUnicode";
  ScanError2[ScanError2["InvalidEscapeCharacter"] = 5] = "InvalidEscapeCharacter";
  ScanError2[ScanError2["InvalidCharacter"] = 6] = "InvalidCharacter";
})(ScanError || (ScanError = {}));
var SyntaxKind;
(function(SyntaxKind2) {
  SyntaxKind2[SyntaxKind2["OpenBraceToken"] = 1] = "OpenBraceToken";
  SyntaxKind2[SyntaxKind2["CloseBraceToken"] = 2] = "CloseBraceToken";
  SyntaxKind2[SyntaxKind2["OpenBracketToken"] = 3] = "OpenBracketToken";
  SyntaxKind2[SyntaxKind2["CloseBracketToken"] = 4] = "CloseBracketToken";
  SyntaxKind2[SyntaxKind2["CommaToken"] = 5] = "CommaToken";
  SyntaxKind2[SyntaxKind2["ColonToken"] = 6] = "ColonToken";
  SyntaxKind2[SyntaxKind2["NullKeyword"] = 7] = "NullKeyword";
  SyntaxKind2[SyntaxKind2["TrueKeyword"] = 8] = "TrueKeyword";
  SyntaxKind2[SyntaxKind2["FalseKeyword"] = 9] = "FalseKeyword";
  SyntaxKind2[SyntaxKind2["StringLiteral"] = 10] = "StringLiteral";
  SyntaxKind2[SyntaxKind2["NumericLiteral"] = 11] = "NumericLiteral";
  SyntaxKind2[SyntaxKind2["LineCommentTrivia"] = 12] = "LineCommentTrivia";
  SyntaxKind2[SyntaxKind2["BlockCommentTrivia"] = 13] = "BlockCommentTrivia";
  SyntaxKind2[SyntaxKind2["LineBreakTrivia"] = 14] = "LineBreakTrivia";
  SyntaxKind2[SyntaxKind2["Trivia"] = 15] = "Trivia";
  SyntaxKind2[SyntaxKind2["Unknown"] = 16] = "Unknown";
  SyntaxKind2[SyntaxKind2["EOF"] = 17] = "EOF";
})(SyntaxKind || (SyntaxKind = {}));
var parse3 = parse2;
var parseTree2 = parseTree;
var getNodeValue2 = getNodeValue;
var ParseErrorCode;
(function(ParseErrorCode2) {
  ParseErrorCode2[ParseErrorCode2["InvalidSymbol"] = 1] = "InvalidSymbol";
  ParseErrorCode2[ParseErrorCode2["InvalidNumberFormat"] = 2] = "InvalidNumberFormat";
  ParseErrorCode2[ParseErrorCode2["PropertyNameExpected"] = 3] = "PropertyNameExpected";
  ParseErrorCode2[ParseErrorCode2["ValueExpected"] = 4] = "ValueExpected";
  ParseErrorCode2[ParseErrorCode2["ColonExpected"] = 5] = "ColonExpected";
  ParseErrorCode2[ParseErrorCode2["CommaExpected"] = 6] = "CommaExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBraceExpected"] = 7] = "CloseBraceExpected";
  ParseErrorCode2[ParseErrorCode2["CloseBracketExpected"] = 8] = "CloseBracketExpected";
  ParseErrorCode2[ParseErrorCode2["EndOfFileExpected"] = 9] = "EndOfFileExpected";
  ParseErrorCode2[ParseErrorCode2["InvalidCommentToken"] = 10] = "InvalidCommentToken";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfComment"] = 11] = "UnexpectedEndOfComment";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfString"] = 12] = "UnexpectedEndOfString";
  ParseErrorCode2[ParseErrorCode2["UnexpectedEndOfNumber"] = 13] = "UnexpectedEndOfNumber";
  ParseErrorCode2[ParseErrorCode2["InvalidUnicode"] = 14] = "InvalidUnicode";
  ParseErrorCode2[ParseErrorCode2["InvalidEscapeCharacter"] = 15] = "InvalidEscapeCharacter";
  ParseErrorCode2[ParseErrorCode2["InvalidCharacter"] = 16] = "InvalidCharacter";
})(ParseErrorCode || (ParseErrorCode = {}));
function printParseErrorCode(code) {
  switch (code) {
    case 1:
      return "InvalidSymbol";
    case 2:
      return "InvalidNumberFormat";
    case 3:
      return "PropertyNameExpected";
    case 4:
      return "ValueExpected";
    case 5:
      return "ColonExpected";
    case 6:
      return "CommaExpected";
    case 7:
      return "CloseBraceExpected";
    case 8:
      return "CloseBracketExpected";
    case 9:
      return "EndOfFileExpected";
    case 10:
      return "InvalidCommentToken";
    case 11:
      return "UnexpectedEndOfComment";
    case 12:
      return "UnexpectedEndOfString";
    case 13:
      return "UnexpectedEndOfNumber";
    case 14:
      return "InvalidUnicode";
    case 15:
      return "InvalidEscapeCharacter";
    case 16:
      return "InvalidCharacter";
  }
  return "<unknown ParseErrorCode>";
}

// packages/core/dist/mantine.js
var unknown = (at2) => ({ at: at2, kind: "unknown" });
function withoutComments2(text2) {
  let out = "";
  for (let index = 0; index < text2.length; index++) {
    const char = text2[index];
    if (char === '"' || char === "'" || char === "`") {
      const start = index;
      for (index++; index < text2.length && text2[index] !== char; index++)
        if (text2[index] === "\\")
          index++;
      out += text2.slice(start, index + 1);
    } else if (text2.startsWith("//", index)) {
      const end = text2.indexOf("\n", index);
      const stop = end === -1 ? text2.length : end;
      out += " ".repeat(stop - index);
      index = stop - 1;
    } else if (text2.startsWith("/*", index)) {
      const end = text2.indexOf("*/", index + 2);
      const stop = end === -1 ? text2.length : end + 2;
      out += text2.slice(index, stop).replace(/[^\n]/g, " ");
      index = stop - 1;
    } else
      out += char;
  }
  return out;
}
var SPACE = /\s/;
var WORD = /[\w$]/;
var skipSpace = (text2, index) => {
  while (index < text2.length && SPACE.test(text2[index]))
    index++;
  return index;
};
function readWord(text2, index) {
  let end = index;
  while (end < text2.length && WORD.test(text2[end]))
    end++;
  return text2.slice(index, end);
}
function stringEnd(text2, index) {
  const quote = text2[index];
  for (index++; index < text2.length && text2[index] !== quote; index++) {
    if (text2[index] === "\\")
      index++;
    else if (quote === "`" && text2.startsWith("${", index))
      index = closing2(text2, index + 1) - 1;
  }
  return index + 1;
}
function closing2(text2, open) {
  const pairs = { "{": "}", "(": ")", "[": "]" };
  const stack = [];
  for (let index = open; index < text2.length; index++) {
    const char = text2[index];
    if (char === '"' || char === "'" || char === "`")
      index = stringEnd(text2, index) - 1;
    else if (pairs[char])
      stack.push(pairs[char]);
    else if (char === stack.at(-1)) {
      stack.pop();
      if (stack.length === 0)
        return index + 1;
    }
  }
  return text2.length;
}
function expressionEnd(text2, index, type = false) {
  let angles = 0;
  for (; index < text2.length; index++) {
    const char = text2[index];
    if (char === '"' || char === "'" || char === "`")
      index = stringEnd(text2, index) - 1;
    else if (char === "(" || char === "[" || char === "{")
      index = closing2(text2, index) - 1;
    else if (text2.startsWith("=>", index))
      index++;
    else if (type && char === "<")
      angles++;
    else if (type && char === ">" && angles > 0)
      angles--;
    else if (angles === 0 && /[,;)\]}]/.test(char))
      return index;
    else if (type && angles === 0 && char === "=")
      return index;
    else if (type && angles === 0 && char === "\n" && endsType(text2, index) && /^\s*[\w$@]/.test(text2.slice(index + 1, index + 80)))
      return index;
  }
  return text2.length;
}
function endsType(text2, index) {
  let before = index - 1;
  while (before >= 0 && /[ \t\r]/.test(text2[before]))
    before--;
  return /[\w$)\]}'"`]/.test(text2[before] ?? "");
}
function stringAt(text2, index) {
  const end = stringEnd(text2, index);
  const inner = text2.slice(index + 1, end - 1);
  if (text2[index] === "`" && inner.includes("${"))
    return { end };
  return { value: inner.replace(/\\(.)/g, "$1"), end };
}
function placedAt(value, at2) {
  switch (value.kind) {
    case "object":
      return { ...value, at: at2, entries: new Map([...value.entries].map(([key2, inner]) => [key2, placedAt(inner, at2)])) };
    case "array":
      return { ...value, at: at2, items: value.items.map((inner) => placedAt(inner, at2)) };
    default:
      return { ...value, at: at2 };
  }
}
function merged(values, at2) {
  const objects = values.filter((value) => value.kind === "object");
  if (objects.length === 0)
    return unknown(at2);
  const entries = /* @__PURE__ */ new Map();
  for (const object of objects) {
    for (const [key2, value] of object.entries) {
      const before = entries.get(key2);
      entries.set(key2, before?.kind === "object" && value.kind === "object" ? merged([before, value], value.at) : value);
    }
  }
  return { at: objects.at(-1).at, kind: "object", entries };
}
function converted(value, units, at2) {
  const scaled = (amount) => units === "rem" ? amount === "0rem" ? amount : `calc(${amount} * var(--mantine-scale))` : amount;
  const convert = (input2) => {
    if (input2 === 0 || input2 === "0")
      return `0${units}`;
    if (typeof input2 === "number")
      return scaled(`${input2 / 16}${units}`);
    if (input2 === "" || /^(?:calc|clamp)\(|rgba\(/.test(input2))
      return input2;
    if (input2.includes(","))
      return input2.split(",").map(convert).join(",");
    if (input2.includes(" "))
      return input2.split(" ").map(convert).join(" ");
    if (input2.includes(units))
      return scaled(input2);
    const number = Number(input2.replace("px", ""));
    return Number.isNaN(number) ? input2 : scaled(`${number / 16}${units}`);
  };
  if (value.kind !== "string" && value.kind !== "number")
    return unknown(at2);
  return { at: at2, kind: "string", value: convert(value.value) };
}
function called(name, args, at2) {
  const [first] = args;
  switch (name) {
    case "createTheme":
      return first ?? unknown(at2);
    case "mergeMantineTheme":
      return args[1] ?? unknown(at2);
    case "mergeThemeOverrides":
      return merged(args, at2);
    case "rem":
    case "em":
      return first ? converted(first, name, at2) : unknown(at2);
    case "colorsTuple":
      if (first?.kind === "string")
        return { at: at2, kind: "array", items: Array.from({ length: 10 }, () => first) };
      return first ?? unknown(at2);
    case "virtualColor": {
      if (first?.kind !== "object")
        return unknown(at2);
      const text2 = (key2) => {
        const inner = first.entries.get(key2);
        return inner?.kind === "string" ? inner.value : void 0;
      };
      return { at: at2, kind: "virtual", name: text2("name"), light: text2("light"), dark: text2("dark") };
    }
    case "Array":
      return first?.kind === "number" && first.value >= 0 && first.value <= 100 ? { at: at2, kind: "array", items: Array.from({ length: first.value }, () => unknown(at2)) } : unknown(at2);
    case "generateColors":
      return { at: at2, kind: "array", items: Array.from({ length: 10 }, () => unknown(at2)) };
    default:
      return unknown(at2);
  }
}
function member(value, key2, at2) {
  if (value.kind === "object")
    return value.entries.get(key2) ?? unknown(at2);
  if (value.kind === "array" && /^\d+$/.test(key2))
    return value.items[Number(key2)] ?? unknown(at2);
  return unknown(at2);
}
function namesOnly(value) {
  if (value.kind === "object")
    return { ...value, entries: new Map([...value.entries].map(([key2, inner]) => [key2, namesOnly(inner)])) };
  if (value.kind === "array")
    return { ...value, items: value.items.map(namesOnly) };
  return unknown(value.at);
}
function either(a, b) {
  if (a.kind === "unknown")
    return namesOnly(b);
  if (b.kind === "unknown")
    return namesOnly(a);
  if (a.kind === "object" && b.kind === "object") {
    const entries = /* @__PURE__ */ new Map();
    for (const key2 of /* @__PURE__ */ new Set([...a.entries.keys(), ...b.entries.keys()])) {
      const one = a.entries.get(key2);
      const other = b.entries.get(key2);
      entries.set(key2, one && other ? either(one, other) : namesOnly(one ?? other));
    }
    return { at: a.at, kind: "object", entries };
  }
  if (a.kind === "array" && b.kind === "array") {
    const items = Array.from({ length: Math.max(a.items.length, b.items.length) }, (_, index) => {
      const one = a.items[index];
      const other = b.items[index];
      return one && other ? either(one, other) : namesOnly(one ?? other);
    });
    return { at: a.at, kind: "array", items };
  }
  if ((a.kind === "string" || a.kind === "number") && a.kind === b.kind && a.value === b.value)
    return a;
  if (a.kind === "virtual" && b.kind === "virtual" && a.name === b.name && a.light === b.light && a.dark === b.dark)
    return a;
  return unknown(a.at);
}
function anyOf(value) {
  const inner = value.kind === "object" ? [...value.entries.values()] : value.kind === "array" ? value.items : [];
  return inner.length ? inner.reduce(either) : unknown(value.at);
}
function choices(text2, start, stop) {
  const found = [];
  for (let index = start; index < stop; index++) {
    const char = text2[index];
    if (char === '"' || char === "'" || char === "`")
      index = stringEnd(text2, index) - 1;
    else if (char === "(" || char === "[" || char === "{")
      index = closing2(text2, index) - 1;
    else if (text2.startsWith("=>", index))
      break;
    else if (char === "?" && text2[index + 1] === "?")
      found.push({ at: index++, operator: "??" });
    else if (char === "?" && text2[index + 1] === "." && !/\d/.test(text2[index + 2] ?? ""))
      index++;
    else if (char === "?")
      found.push({ at: index, operator: "?" });
    else if (char === ":")
      found.push({ at: index, operator: ":" });
    else if (char === "|" && text2[index + 1] === "|")
      found.push({ at: index++, operator: "||" });
  }
  return found;
}
function objectCall(name, args, at2) {
  const [first] = args;
  switch (name) {
    case "entries":
    case "values":
    case "keys": {
      if (first?.kind !== "object" && first?.kind !== "array")
        return unknown(at2);
      const pairs = first.kind === "object" ? [...first.entries] : first.items.map((item, index) => [String(index), item]);
      const key2 = (text2) => ({ at: at2, kind: "string", value: text2 });
      const items = pairs.map(([text2, item]) => name === "values" ? item : name === "keys" ? key2(text2) : { at: at2, kind: "array", items: [key2(text2), item] });
      return { at: at2, kind: "array", items };
    }
    case "fromEntries": {
      if (first?.kind !== "array")
        return unknown(at2);
      const entries = /* @__PURE__ */ new Map();
      for (const pair of first.items) {
        const key2 = pair.kind === "array" ? pair.items[0] : void 0;
        if (key2?.kind !== "string" && key2?.kind !== "number")
          return unknown(at2);
        entries.set(String(key2.value), pair.kind === "array" ? pair.items[1] ?? unknown(at2) : unknown(at2));
      }
      return { at: at2, kind: "object", entries };
    }
    case "assign":
    case "freeze":
      return name === "freeze" ? first ?? unknown(at2) : merged(args, at2);
    default:
      return unknown(at2);
  }
}
function methodCall(value, name, args, from) {
  const [first] = args;
  const at2 = value.at;
  if (value.kind !== "array")
    return unknown(at2);
  switch (name) {
    case "map":
      if (first?.kind !== "function")
        return unknown(at2);
      return { at: at2, kind: "array", items: value.items.map((item, index) => returned(first, [item, { at: at2, kind: "number", value: index }], at2, from)) };
    case "fill":
      return { at: at2, kind: "array", items: value.items.map(() => first ?? unknown(at2)) };
    case "join": {
      const parts = value.items.map((item) => item.kind === "string" || item.kind === "number" ? String(item.value) : void 0);
      if (parts.some((part) => part === void 0))
        return unknown(at2);
      return { at: at2, kind: "string", value: parts.join(first?.kind === "string" ? first.value : ",") };
    }
    default:
      return unknown(at2);
  }
}
var IMPORT = /\b(?:import(?=[\s{])\s*(?!type\b)(?:([\w$]+)\s*,?\s*)?|export\s*)(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g;
var ENDINGS = ["", ".ts", ".tsx", ".js", ".jsx", ".mts", ".mjs", "/index.ts", "/index.tsx", "/index.js", "/index.jsx"];
var MAX_SIZE = 4 * 1024 * 1024;
function namesIn2(list2) {
  const names = /* @__PURE__ */ new Map();
  for (const part of list2?.split(",") ?? []) {
    const [from, as = from] = part.replace(/^\s*type\s+/, "").split(/\s+as\s+/).map((word) => word.trim());
    if (from && as)
      names.set(as, from);
  }
  return names;
}
var stripped = /* @__PURE__ */ new Map();
function sourceAt(file, raw, from) {
  let known = stripped.get(file);
  if (known?.raw !== raw) {
    known = { raw, text: withoutComments2(raw) };
    stripped.set(file, known);
  }
  return { file, text: known.text, read: from.read, depth: from.depth + 1 };
}
function importOf(source, name) {
  if (source.depth > 4)
    return void 0;
  for (const match of source.text.matchAll(IMPORT)) {
    const [whole, fallback, named, path] = match;
    let exported;
    if (fallback === name)
      exported = "default";
    for (const [as, from] of namesIn2(named))
      if (as === name)
        exported = from;
    if (!exported || whole.startsWith("export") && !named)
      continue;
    const found = moduleAt(source, path);
    if (found)
      return { source: found, name: exported };
  }
  for (const [, path] of source.text.matchAll(EXPORT_ALL)) {
    const found = moduleAt(source, path);
    if (found && exports2(found, name))
      return { source: found, name };
  }
  return void 0;
}
var EXPORT_ALL = /\bexport\s*\*\s*from\s*['"]([^'"]+)['"]/g;
function exports2(source, name) {
  const word = name.replace(/\$/g, "\\$");
  if (new RegExp(`\\bexport\\s+(?:const|let|var|function\\*?|class)\\s+${word}(?![\\w$])`).test(source.text))
    return true;
  for (const list2 of source.text.matchAll(/\bexport\s*\{([^}]*)\}/g))
    if (namesIn2(list2[1]).has(name))
      return true;
  if (source.depth > 4)
    return false;
  for (const [, path] of source.text.matchAll(EXPORT_ALL)) {
    const found = moduleAt(source, path);
    if (found && exports2(found, name))
      return true;
  }
  return false;
}
function moduleAt(source, path) {
  const one = /^\.{1,2}\//.test(path) ? (0, import_node_path4.resolve)((0, import_node_path4.dirname)(source.file), path) : aliased(source, path) ?? packageEntry(source, path);
  for (const base of one ? [one] : byConvention(source, path)) {
    const typed = base.match(/^(.*)\.([cm]?)js(x?)$/);
    const candidates = [...ENDINGS.map((ending) => base + ending), ...typed ? [`${typed[1]}.${typed[2]}ts${typed[3]}`] : []];
    for (const file of candidates) {
      const text2 = file === base && !/\.[cm]?[jt]sx?$/.test(file) ? void 0 : source.read(file);
      if (text2 !== void 0 && text2.length <= MAX_SIZE)
        return sourceAt(file, text2, source);
    }
  }
  return void 0;
}
function byConvention(source, path) {
  if (!/^[@~]\//.test(path))
    return [];
  for (let dir = (0, import_node_path4.dirname)(source.file); ; dir = (0, import_node_path4.dirname)(dir)) {
    if (source.read((0, import_node_path4.resolve)(dir, "package.json")) !== void 0)
      return [(0, import_node_path4.resolve)(dir, "src", path.slice(2)), (0, import_node_path4.resolve)(dir, path.slice(2))];
    if ((0, import_node_path4.dirname)(dir) === dir)
      return [];
  }
}
function mantineNames(source) {
  const names = /* @__PURE__ */ new Map();
  for (const match of source.text.matchAll(IMPORT)) {
    if (/^@mantine\//.test(match[3]))
      for (const [as, from] of namesIn2(match[2]))
        names.set(as, from);
  }
  return names;
}
function packageEntry(source, path) {
  if (/^(?:@mantine\/|node:|[./])/.test(path))
    return void 0;
  const parts = path.split("/");
  const count2 = path.startsWith("@") ? 2 : 1;
  const name = parts.slice(0, count2).join("/");
  const subpath = [".", ...parts.slice(count2)].join("/");
  for (let dir = (0, import_node_path4.dirname)(source.file); ; dir = (0, import_node_path4.dirname)(dir)) {
    const root2 = (0, import_node_path4.resolve)(dir, "node_modules", name);
    const text2 = source.read((0, import_node_path4.resolve)(root2, "package.json"));
    if (text2 !== void 0) {
      const json = parse3(text2);
      const entry = exportFor(json?.exports, subpath) ?? (subpath === "." ? json?.module ?? json?.main ?? "index.js" : subpath);
      return (0, import_node_path4.resolve)(root2, entry);
    }
    if ((0, import_node_path4.dirname)(dir) === dir)
      return void 0;
  }
}
function exportFor(exports3, subpath) {
  if (typeof exports3 === "string")
    return subpath === "." ? exports3 : void 0;
  if (!exports3 || typeof exports3 !== "object")
    return void 0;
  const entries = exports3;
  const keyed = Object.keys(entries).some((key2) => key2.startsWith("."));
  if (keyed)
    return exportFor(entries[subpath], ".");
  for (const condition of ["import", "module", "browser", "default", "require"]) {
    const found = exportFor(entries[condition], ".");
    if (found)
      return found;
  }
  return void 0;
}
function aliased(source, path) {
  for (let dir = (0, import_node_path4.dirname)(source.file); ; dir = (0, import_node_path4.dirname)(dir)) {
    for (const name of ["tsconfig.json", "jsconfig.json"]) {
      if (source.read((0, import_node_path4.resolve)(dir, name)) !== void 0)
        return aliasedIn(source, (0, import_node_path4.resolve)(dir, name), path, /* @__PURE__ */ new Set());
    }
    if ((0, import_node_path4.dirname)(dir) === dir)
      return void 0;
  }
}
function aliasedIn(source, config, path, seen) {
  if (seen.has(config) || seen.size > 8)
    return void 0;
  seen.add(config);
  const text2 = source.read(config);
  if (text2 === void 0)
    return void 0;
  const json = parse3(text2);
  const dir = (0, import_node_path4.dirname)(config);
  const options = json?.compilerOptions;
  const base = (0, import_node_path4.resolve)(dir, options?.baseUrl ?? ".");
  for (const [pattern, targets] of Object.entries(options?.paths ?? {})) {
    const [before, after = ""] = pattern.split("*");
    const wild = pattern.includes("*");
    if (wild ? !(path.startsWith(before) && path.endsWith(after) && path.length >= before.length + after.length) : path !== pattern)
      continue;
    const rest = wild ? path.slice(before.length, path.length - after.length) : "";
    const [target] = targets;
    if (target)
      return (0, import_node_path4.resolve)(base, target.replace("*", rest));
  }
  const others = [
    ...[json?.extends ?? []].flat().filter((one) => typeof one === "string" && one.startsWith(".")),
    ...(json?.references ?? []).flatMap((one) => typeof one?.path === "string" ? [one.path] : [])
  ];
  for (const other of others) {
    const file = (0, import_node_path4.resolve)(dir, other);
    const found = aliasedIn(source, file.endsWith(".json") ? file : source.read(`${file}.json`) !== void 0 ? `${file}.json` : (0, import_node_path4.resolve)(file, "tsconfig.json"), path, seen);
    if (found)
      return found;
  }
  return void 0;
}
var Reading = class _Reading {
  source;
  /** Names being worked out, so a name that refers to itself isn't followed forever. */
  resolving = /* @__PURE__ */ new Set();
  /** What this file imports from Mantine, by the names it uses. */
  mantine;
  constructor(source) {
    this.source = source;
  }
  /** The value of the expression at `index`, and where it ends. */
  expression(index, scope = /* @__PURE__ */ new Map()) {
    const { text: text2 } = this.source;
    const start = skipSpace(text2, index);
    let { value, end } = this.primary(start, scope);
    const next = skipSpace(text2, end);
    if (text2.slice(end, next).includes("\n") && /[\w$'"`@#{}<]/.test(text2[next] ?? ""))
      return { value, end };
    end = next;
    if (end < text2.length && !/[,;)\]}]/.test(text2[end])) {
      const stop = expressionEnd(text2, end);
      return { value: this.chosen(start, stop, scope) ?? unknown(value.at), end: stop };
    }
    return { value, end };
  }
  /** What `a ? b : c`, `a || b` or `a ?? b` between two places may be, or undefined where that isn't what is there. */
  chosen(start, stop, scope) {
    const found = choices(this.source.text, start, stop);
    const question = found.findIndex(({ operator }) => operator === "?");
    if (question !== -1) {
      let inner = 0;
      for (const { at: at2, operator } of found.slice(question + 1)) {
        if (operator === "?")
          inner++;
        else if (operator === ":" && inner-- === 0)
          return either(this.between(found[question].at + 1, at2, scope), this.between(at2 + 1, stop, scope));
      }
      return void 0;
    }
    if (found.length === 0 || found.some(({ operator }) => operator === ":"))
      return void 0;
    const edges = [start, ...found.flatMap(({ at: at2 }) => [at2, at2 + 2]), stop];
    const parts = [];
    for (let index = 0; index < edges.length; index += 2)
      parts.push(this.between(edges[index], edges[index + 1], scope));
    return parts.reduce(either);
  }
  /** The value of the expression that fills `start` to `stop`. */
  between(start, stop, scope) {
    const { text: text2 } = this.source;
    const from = skipSpace(text2, start);
    if (from >= stop)
      return unknown(start);
    const { value, end } = this.primary(from, scope);
    if (skipSpace(text2, end) >= stop)
      return value;
    return this.chosen(from, stop, scope) ?? unknown(from);
  }
  primary(index, scope) {
    const { text: text2 } = this.source;
    const char = text2[index];
    if (char === void 0)
      return { value: unknown(index), end: index };
    if (char === "{")
      return this.object(index, scope);
    if (char === "[")
      return this.array(index, scope);
    if (char === '"' || char === "'" || char === "`") {
      const { value: value2, end: end2 } = stringAt(text2, index);
      return this.postfix(value2 === void 0 ? unknown(index) : { at: index, kind: "string", value: value2 }, end2, scope);
    }
    const number = text2.slice(index).match(/^-?(?:\d[\d_]*\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    if (number)
      return this.postfix({ at: index, kind: "number", value: Number(number[0].replace(/_/g, "")) }, index + number[0].length, scope);
    if (char === "(") {
      const close = closing2(text2, index);
      const after2 = skipSpace(text2, close);
      const arrow = text2.startsWith("=>", after2) ? after2 : this.arrowAfterType(after2);
      if (arrow !== void 0)
        return this.arrow(text2.slice(index + 1, close - 1), arrow + 2, index);
      const inner = this.expression(index + 1, scope);
      return this.postfix(inner.value, close, scope);
    }
    const word = readWord(text2, index);
    if (!word)
      return { value: unknown(index), end: expressionEnd(text2, index) };
    let end = index + word.length;
    if (word === "async")
      return this.primary(skipSpace(text2, end), scope);
    if (word === "function") {
      const open = text2.indexOf("(", end);
      const close = closing2(text2, open);
      return this.arrowBody(text2.slice(open + 1, close - 1), text2.indexOf("{", close), index);
    }
    const after = skipSpace(text2, end);
    if (text2.startsWith("=>", after))
      return this.arrow(word, after + 2, index);
    if (/^(?:true|false|null|undefined|new|this|typeof|void)$/.test(word)) {
      return { value: unknown(index), end: expressionEnd(text2, index) };
    }
    const path = [word];
    for (; ; ) {
      const next2 = skipSpace(text2, end);
      if (text2[next2] === "." || text2.startsWith("?.", next2)) {
        const start = skipSpace(text2, next2 + (text2[next2] === "." ? 1 : 2));
        const key2 = readWord(text2, start);
        if (!key2)
          break;
        path.push(key2);
        end = start + key2.length;
      } else if (text2[next2] === "[" || text2[next2] === "(" || text2[next2] === "!" || /^(?:as|satisfies)\b/.test(text2.slice(next2))) {
        break;
      } else
        break;
    }
    const next = skipSpace(text2, end);
    if (text2[next] === "(") {
      const close = closing2(text2, next);
      const args = this.list(next + 1, close - 1, scope);
      this.mantine ??= mantineNames(this.source);
      if (path.length === 2 && path[0] === "Object")
        return this.postfix(objectCall(path[1], args, index), close, scope);
      const name = (path.length === 1 ? this.mantine.get(path[0]) : void 0) ?? path.at(-1);
      const value2 = path.length === 1 || /^(?:createTheme|mergeMantineTheme|mergeThemeOverrides|rem|em|colorsTuple|virtualColor|generateColors)$/.test(name) ? called(name, args, index) : unknown(index);
      return this.postfix(value2, close, scope);
    }
    let value = this.named(word, index, scope);
    for (const key2 of path.slice(1))
      value = member(value, key2, index);
    return this.postfix(value, end, scope);
  }
  /** `[7]`, `!`, `as const` and `satisfies X` after a value. */
  postfix(value, index, scope) {
    const { text: text2 } = this.source;
    for (; ; ) {
      const next = skipSpace(text2, index);
      if (text2[next] === "!" && text2[next + 1] !== "=")
        index = next + 1;
      else if (text2[next] === "[") {
        const close = closing2(text2, next);
        const key2 = this.expression(next + 1, scope).value;
        value = key2.kind === "string" || key2.kind === "number" ? member(value, String(key2.value), value.at) : anyOf(value);
        index = close;
      } else if (text2[next] === "." && WORD.test(text2[next + 1] ?? "")) {
        const key2 = readWord(text2, next + 1);
        const open = skipSpace(text2, next + 1 + key2.length);
        if (text2[open] === "(") {
          const close = closing2(text2, open);
          value = methodCall(value, key2, this.list(open + 1, close - 1, scope), this.source);
          index = close;
        } else {
          value = member(value, key2, value.at);
          index = next + 1 + key2.length;
        }
      } else if (/^(?:as|satisfies)\b/.test(text2.slice(next))) {
        index = expressionEnd(text2, next + 3, true);
      } else
        return { value, end: index };
    }
  }
  /** The `=>` after `(…): Type`, if there is one. */
  arrowAfterType(index) {
    const { text: text2 } = this.source;
    if (text2[index] !== ":")
      return void 0;
    const end = expressionEnd(text2, index + 1, true);
    return text2.startsWith("=>", end) ? end : void 0;
  }
  arrow(params, body, at2) {
    const { text: text2 } = this.source;
    const start = skipSpace(text2, body);
    const value = { at: at2, kind: "function", params: paramNames(params), body: start, source: this.source };
    return { value, end: text2[start] === "{" ? closing2(text2, start) : expressionEnd(text2, start) };
  }
  /** A `function (…) {…}`: its body is what it returns first. */
  arrowBody(params, open, at2) {
    const value = { at: at2, kind: "function", params: paramNames(params), body: open, source: this.source };
    return { value, end: closing2(this.source.text, open) };
  }
  object(open, scope) {
    const { text: text2 } = this.source;
    const close = closing2(text2, open);
    const entries = /* @__PURE__ */ new Map();
    let index = open + 1;
    while (index < close - 1) {
      index = skipSpace(text2, index);
      if (index >= close - 1)
        break;
      if (text2[index] === ",") {
        index++;
        continue;
      }
      if (text2.startsWith("...", index)) {
        const { value, end: end2 } = this.expression(index + 3, scope);
        if (value.kind === "object")
          for (const [key3, inner] of value.entries)
            entries.set(key3, inner);
        index = end2;
        continue;
      }
      let key2;
      let end;
      if (text2[index] === '"' || text2[index] === "'" || text2[index] === "`") {
        const read = stringAt(text2, index);
        key2 = read.value;
        end = read.end;
      } else if (text2[index] === "[") {
        end = closing2(text2, index);
      } else {
        const word = text2.slice(index).match(/^[\w$]+/)?.[0];
        if (!word) {
          index = expressionEnd(text2, index) + 1;
          continue;
        }
        key2 = word;
        end = index + word.length;
      }
      const next = skipSpace(text2, end);
      if (text2[next] === ":") {
        const { value, end: valueEnd } = this.expression(next + 1, scope);
        if (key2 !== void 0)
          entries.set(key2, value);
        index = valueEnd;
      } else if (text2[next] === "(") {
        const body = text2.indexOf("{", closing2(text2, next));
        index = body === -1 ? close : closing2(text2, body);
      } else {
        if (key2 !== void 0)
          entries.set(key2, this.named(key2, index, scope));
        index = next;
      }
    }
    return this.postfix({ at: open, kind: "object", entries }, close, scope);
  }
  array(open, scope) {
    const close = closing2(this.source.text, open);
    return this.postfix({ at: open, kind: "array", items: this.list(open + 1, close - 1, scope) }, close, scope);
  }
  /** Comma-separated values from `start` to `stop`. */
  list(start, stop, scope) {
    const { text: text2 } = this.source;
    const items = [];
    let index = start;
    while (index < stop) {
      index = skipSpace(text2, index);
      if (index >= stop)
        break;
      if (text2.startsWith("...", index)) {
        const { value: value2, end: end2 } = this.expression(index + 3, scope);
        if (value2.kind === "array")
          items.push(...value2.items);
        index = end2 + 1;
        continue;
      }
      const { value, end } = this.expression(index, scope);
      items.push(value);
      index = end + 1;
    }
    return items;
  }
  /** What a name stands for: a parameter, a `const` in this file, or something the file imports from the project. */
  named(name, at2, scope = /* @__PURE__ */ new Map()) {
    const inScope = scope.get(name);
    if (inScope)
      return inScope;
    if (this.resolving.has(name))
      return unknown(at2);
    this.resolving.add(name);
    try {
      const { text: text2 } = this.source;
      const declared = new RegExp(`\\b(?:const|let|var)\\s+${escape(name)}\\s*(?=[:=])`).exec(text2);
      if (declared) {
        let index = declared.index + declared[0].length;
        if (text2[index] === ":")
          index = expressionEnd(text2, index + 1, true);
        if (text2[index] === "=")
          return this.expression(index + 1).value;
      }
      const fn = new RegExp(`\\bfunction\\s+${escape(name)}\\s*\\(`).exec(text2);
      if (fn) {
        const open = fn.index + fn[0].length - 1;
        const close = closing2(text2, open);
        return { at: fn.index, kind: "function", params: paramNames(text2.slice(open + 1, close - 1)), body: text2.indexOf("{", close), source: this.source };
      }
      const listed = this.declaredInList(name);
      if (listed !== void 0)
        return this.expression(listed).value;
      for (const list2 of text2.matchAll(/\bexport\s*\{([^}]*)\}(?!\s*from)/g)) {
        const local = namesIn2(list2[1]).get(name);
        if (local && local !== name)
          return this.named(local, at2, scope);
      }
      const imported = importOf(this.source, name);
      if (imported) {
        const other = new _Reading(imported.source);
        const value = imported.name === "default" ? other.defaultExport() : other.named(imported.name, 0);
        return value.kind === "function" ? value : placedAt(value, at2);
      }
      return unknown(at2);
    } finally {
      this.resolving.delete(name);
    }
  }
  /** Where the value starts of a name declared after a comma in a `const`, `let` or `var` list. */
  declaredInList(name) {
    const { text: text2 } = this.source;
    if (!new RegExp(`,\\s*${escape(name)}\\s*=(?![=>])`).test(text2))
      return void 0;
    for (const declaration of text2.matchAll(/\b(?:const|let|var)\s+/g)) {
      let index = declaration.index + declaration[0].length;
      for (; ; ) {
        const word = readWord(text2, index);
        if (!word)
          break;
        let next = skipSpace(text2, index + word.length);
        if (text2[next] === ":")
          next = expressionEnd(text2, next + 1, true);
        if (text2[next] !== "=")
          break;
        if (word === name)
          return next + 1;
        const end = expressionEnd(text2, next + 1);
        if (text2[end] !== ",")
          break;
        index = skipSpace(text2, end + 1);
      }
    }
    return void 0;
  }
  defaultExport() {
    const match = /\bexport\s+default\s+/.exec(this.source.text);
    return match ? this.expression(match.index + match[0].length).value : unknown(0);
  }
};
var escape = (name) => name.replace(/\$/g, "\\$");
function topLevel(list2) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index <= list2.length; index++) {
    const char = list2[index];
    if (char === "(" || char === "[" || char === "{" || char === "<")
      depth++;
    else if (char === ")" || char === "]" || char === "}" || char === ">")
      depth--;
    else if (char === "," && depth === 0 || char === void 0) {
      parts.push(list2.slice(start, index).trim());
      start = index + 1;
    }
  }
  return parts;
}
function paramNames(params) {
  return topLevel(params).map((param) => {
    if (param.startsWith("[") || param.startsWith("{"))
      return param.slice(0, closing2(param, 0));
    return param.match(/^[\w$]+/)?.[0] ?? "";
  });
}
function bind(scope, param, value) {
  if (param.startsWith("[")) {
    topLevel(param.slice(1, -1)).forEach((part, index) => part && bind(scope, part.replace(/\s*=.*$/s, ""), member(value, String(index), value.at)));
  } else if (param.startsWith("{")) {
    for (const part of topLevel(param.slice(1, -1))) {
      const [key2, alias] = part.replace(/\s*=.*$/s, "").split(/\s*:\s*/);
      if (key2 && /^[\w$]+$/.test(key2))
        bind(scope, alias ?? key2, member(value, key2, value.at));
    }
  } else if (param)
    scope.set(param, value);
}
function returned(fn, args, at2, from) {
  const { text: text2 } = fn.source;
  const scope = /* @__PURE__ */ new Map();
  fn.params.forEach((param, index) => bind(scope, param, args[index] ?? unknown(at2)));
  const reading = new Reading(fn.source);
  let start = fn.body;
  if (text2[start] === "{") {
    const close = closing2(text2, start);
    let index = start + 1;
    start = -1;
    while (index < close - 1) {
      const char = text2[index];
      if (char === '"' || char === "'" || char === "`")
        index = stringEnd(text2, index);
      else if (char === "{" || char === "(" || char === "[")
        index = closing2(text2, index);
      else if (/^return\b/.test(text2.slice(index, index + 7)) && !WORD.test(text2[index - 1] ?? "")) {
        start = index + 6;
        break;
      } else
        index++;
    }
    if (start === -1)
      return unknown(at2);
  }
  const { value } = reading.expression(start, scope);
  return fn.source.file === from.file ? value : placedAt(value, at2);
}
var SIZES = [
  ["breakpoints", "breakpoint"],
  ["spacing", "spacing"],
  ["fontSizes", "font-size"],
  ["lineHeights", "line-height"],
  ["shadows", "shadow"],
  ["radius", "radius"]
];
var DEFAULT_COLORS = ["dark", "gray", "red", "pink", "grape", "violet", "indigo", "blue", "cyan", "teal", "green", "lime", "yellow", "orange"];
var text = (value) => {
  if (value?.kind === "number")
    return String(value.value);
  if (value?.kind !== "string")
    return void 0;
  const plain3 = value.value.trim().replace(/;+$/, "");
  return /[;{}\n]/.test(plain3) ? void 0 : plain3;
};
function themeDeclarations(theme) {
  if (theme.kind !== "object")
    return [];
  const found = [];
  const set = (scheme, name, value, at2, versioned = false) => found.push({ scheme, name, value, at: at2, ...versioned ? { versioned } : {} });
  const get = (key2) => theme.entries.get(key2);
  for (const [key2, suffix] of SIZES) {
    const sizes = get(key2);
    if (sizes?.kind !== "object")
      continue;
    for (const [size, value] of sizes.entries)
      set("all", `--mantine-${suffix}-${size}`, text(value), value.at);
    if (key2 === "lineHeights" && sizes.entries.has("md"))
      set("all", "--mantine-line-height", text(sizes.entries.get("md")), sizes.entries.get("md").at);
  }
  for (const [key2, name] of [
    ["white", "--mantine-color-white"],
    ["black", "--mantine-color-black"],
    ["fontFamily", "--mantine-font-family"],
    ["fontFamilyMonospace", "--mantine-font-family-monospace"],
    ["scale", "--mantine-scale"]
  ]) {
    const value = get(key2);
    if (value)
      set("all", name, text(value), value.at);
  }
  const black = get("black");
  if (black)
    set("light", "--mantine-color-text", text(black), black.at);
  const white = get("white");
  if (white)
    set("light", "--mantine-color-body", text(white), white.at);
  const radius = get("defaultRadius");
  if (radius) {
    const named = radius.kind === "string" && /^[a-z]+$/.test(radius.value);
    set("all", "--mantine-radius-default", named ? `var(--mantine-radius-${radius.value})` : text(converted(radius, "rem", radius.at)), radius.at);
  }
  const headings = get("headings");
  if (headings?.kind === "object") {
    const family = headings.entries.get("fontFamily");
    if (family)
      set("all", "--mantine-font-family-headings", text(family), family.at);
    const weight = headings.entries.get("fontWeight");
    if (weight)
      set("all", "--mantine-heading-font-weight", text(weight), weight.at);
    const sizes = headings.entries.get("sizes");
    if (sizes?.kind === "object") {
      for (const [heading, size] of sizes.entries) {
        if (size.kind !== "object")
          continue;
        for (const [key2, suffix] of [["fontSize", "font-size"], ["lineHeight", "line-height"], ["fontWeight", "font-weight"]]) {
          const value = size.entries.get(key2);
          if (value)
            set("all", `--mantine-${heading}-${suffix}`, text(value), value.at);
        }
      }
    }
  }
  const shade = get("primaryShade");
  const shadeIn = (scheme) => {
    const value = shade?.kind === "object" ? shade.entries.get(scheme) : shade;
    return value?.kind === "number" ? value.value : scheme === "light" ? 6 : 8;
  };
  const colors = get("colors");
  const own = colors?.kind === "object" ? colors.entries : /* @__PURE__ */ new Map();
  const variants = (scheme, name, at2) => {
    const primary2 = shadeIn(scheme);
    const color = (index) => `var(--mantine-color-${name}-${index})`;
    set(scheme, `--mantine-color-${name}-text`, scheme === "light" ? `var(--mantine-color-${name}-filled)` : color(4), at2);
    set(scheme, `--mantine-color-${name}-filled`, color(primary2), at2);
    set(scheme, `--mantine-color-${name}-filled-hover`, color(primary2 === 9 ? 8 : primary2 + 1), at2);
    set(scheme, `--mantine-color-${name}-outline`, color(scheme === "light" ? primary2 : Math.max(primary2 - 4, 0)), at2);
    for (const variant of ["light", "light-hover", "light-color", "outline-hover"])
      set(scheme, `--mantine-color-${name}-${variant}`, void 0, at2, true);
  };
  const shades = (value) => Array.from({ length: 10 }, (_, index) => value?.kind === "array" ? value.items[index] : void 0);
  for (const [name, value] of own) {
    if (value.kind === "virtual") {
      for (const scheme of ["light", "dark"]) {
        const from = own.get(value[scheme] ?? "");
        shades(from).forEach((item, index) => set(scheme, `--mantine-color-${value.name ?? name}-${index}`, text(item), value.at));
        variants(scheme, value.name ?? name, value.at);
      }
      continue;
    }
    shades(value).forEach((item, index) => set("all", `--mantine-color-${name}-${index}`, text(item), item?.at ?? value.at));
    variants("light", name, value.at);
    variants("dark", name, value.at);
  }
  if (shade) {
    for (const name of DEFAULT_COLORS)
      if (!own.has(name))
        for (const scheme of ["light", "dark"])
          variants(scheme, name, shade.at);
  }
  const primary = get("primaryColor");
  if (primary?.kind === "string" || shade) {
    const name = primary?.kind === "string" ? primary.value : "blue";
    const at2 = (primary ?? shade).at;
    for (let index = 0; index < 10; index++)
      set("all", `--mantine-primary-color-${index}`, `var(--mantine-color-${name}-${index})`, at2);
    for (const variant of ["filled", "filled-hover", "light", "light-hover", "light-color"]) {
      set("all", `--mantine-primary-color-${variant}`, `var(--mantine-color-${name}-${variant})`, at2);
    }
    set("light", "--mantine-color-anchor", `var(--mantine-color-${name}-${shadeIn("light")})`, at2);
    set("dark", "--mantine-color-anchor", `var(--mantine-color-${name}-4)`, at2);
  }
  return found;
}
function resolverDeclarations(result) {
  if (result.kind !== "object")
    return [];
  const found = [];
  for (const [key2, scheme] of [["variables", "all"], ["light", "light"], ["dark", "dark"]]) {
    const group = result.entries.get(key2);
    if (group?.kind !== "object")
      continue;
    for (const [name, value] of group.entries)
      if (name.startsWith("--"))
        found.push({ scheme, name, value: text(value), at: value.at });
  }
  return found;
}
var THEME = /\b(?:createTheme|mergeMantineTheme|mergeThemeOverrides)\s*\(|\b(?:const|let|var)\s+[\w$]+\s*:\s*(?:MantineThemeOverride|Partial<MantineTheme>)\s*=/g;
var RESOLVER = /\b(?:const|let|var)\s+[\w$]+\s*:\s*CSSVariablesResolver\s*=/g;
var hasMantineTheme = (text2) => /\b(?:createTheme|mergeMantineTheme|mergeThemeOverrides)\s*(?:\(|as\s+[\w$]+)|\bMantineThemeOverride\b|\bCSSVariablesResolver\b|\bcssVariablesResolver\s*=\s*\{|<\w*Provider\b[^>]*\btheme=\{/.test(text2);
function mantineDeclarations(file, text2, read) {
  if (!hasMantineTheme(text2))
    return [];
  const source = { file, text: withoutComments2(text2), read, depth: 0 };
  const reading = new Reading(source);
  const found = [];
  const themes = [];
  const seen = /* @__PURE__ */ new Set();
  const once = (value) => {
    const key2 = value.kind === "function" ? `${value.source.file}:${value.at}` : `${value.kind}:${value.at}`;
    if (seen.has(key2))
      return false;
    seen.add(key2);
    return true;
  };
  const addTheme = (value) => {
    if (value.kind !== "object" || !once(value))
      return;
    themes.push(value);
    found.push(...themeDeclarations(value));
  };
  const addResolver = (value, theme, at2) => {
    if (value.kind !== "function" || !once(value))
      return;
    found.push(...resolverDeclarations(returned(value, [theme ?? unknown(at2)], at2, source)));
  };
  for (const match of source.text.matchAll(THEME)) {
    const start = match[0].endsWith("=") ? match.index + match[0].length : match.index;
    addTheme(reading.expression(start).value);
  }
  for (const [as, name] of mantineNames(source)) {
    if (as === name || !/^(?:createTheme|mergeMantineTheme|mergeThemeOverrides)$/.test(name))
      continue;
    const call = new RegExp(`(?<![\\w$.])${as.replace(/\$/g, "\\$")}\\s*\\(`, "g");
    for (const match of source.text.matchAll(call))
      addTheme(reading.expression(match.index).value);
  }
  for (const tag of source.text.matchAll(/<(\w*Provider)\b/g)) {
    const end = tagEnd(source.text, tag.index + tag[0].length);
    const inside = source.text.slice(tag.index, end);
    let theme;
    for (const attribute of inside.matchAll(/\b(theme|cssVariablesResolver)=\{/g)) {
      const at2 = tag.index + attribute.index + attribute[0].length;
      const { value } = reading.expression(at2);
      if (attribute[1] === "theme") {
        theme = value;
        addTheme(value);
      } else
        addResolver(value, theme ?? themes[0], at2);
    }
  }
  for (const match of source.text.matchAll(RESOLVER)) {
    addResolver(reading.expression(match.index + match[0].length).value, themes[0], match.index);
  }
  return found;
}
function tagEnd(text2, index) {
  for (; index < text2.length; index++) {
    const char = text2[index];
    if (char === "{")
      index = closing2(text2, index) - 1;
    else if (char === '"' || char === "'")
      index = stringEnd(text2, index) - 1;
    else if (char === ">")
      return index + 1;
  }
  return text2.length;
}
var SELECTORS = {
  all: ":root",
  light: ":root[data-mantine-color-scheme='light']",
  dark: ":root[data-mantine-color-scheme='dark']"
};
function withMantineCss(file, text2, css, read) {
  const declarations = mantineDeclarations(file, text2, read);
  if (declarations.length === 0)
    return css;
  const lineOf = (offset) => text2.slice(0, offset).split("\n").length - 1;
  const byLine = /* @__PURE__ */ new Map();
  for (const declaration of declarations) {
    const line = lineOf(declaration.at);
    byLine.set(line, [...byLine.get(line) ?? [], declaration]);
  }
  const lines = css.split("\n");
  while (lines.length < text2.split("\n").length)
    lines.push("");
  const extra = [];
  for (const [line, here] of [...byLine].sort(([a], [b]) => a - b)) {
    const rules = ["all", "light", "dark"].flatMap((scheme) => {
      const known = here.filter((one) => one.scheme === scheme && one.value !== void 0);
      return known.length ? [`${SELECTORS[scheme]} { ${known.map(({ name, value }) => `${name}: ${value};`).join(" ")} }`] : [];
    });
    for (const { name } of here.filter(({ value }) => value === void 0))
      rules.push(`@property ${name} {}`);
    const rule2 = rules.join(" ");
    if (line < lines.length && lines[line].trim() === "")
      lines[line] = rule2;
    else
      extra.push(rule2);
  }
  return [...lines, ...extra].join("\n");
}

// packages/core/dist/css-vars.js
var normalize = (selector) => selector.replace(/\s+/g, " ").replace(/\[\s*([\w|-]+)\s*([~|^$*]?=)\s*(?:"([^"\]]*)"|'([^'\]]*)'|([^\s"'\]]+))\s*\]/g, (_, name, sign, ...values) => {
  const value = values.slice(0, 3).find((part) => part !== void 0) ?? "";
  return `[${name}${sign}'${value}']`;
}).trim();
function canonical(selector) {
  const plain3 = normalize(selector).replace(/:(?:where|is)\(([^(),]*)\)/g, "$1");
  const doubled = plain3.replace(/^(?::root|html)+(?=$|[:.[])/, ":root");
  return doubled.replace(/^:root(?=[.[])/, "").replace(/^((?:\.[\w-]+|\[[^\]]*\]))\1+$/, "$1");
}
function specificity(selector) {
  const seen = normalize(selector).replace(/:where\([^()]*\)/g, "").replace(/:(?:is|not)\(([^()]*)\)/g, "$1");
  const classes = seen.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):[\w-]+/g)?.length ?? 0;
  return classes * 10 + (seen.match(/(?:^|[\s>+~])[a-z][\w-]*/gi)?.length ?? 0);
}
var IMPORT2 = /^(?:url\()?\s*['"]?([^'")\s]+)['"]?\s*\)?/;
function cssOf(path, view) {
  if (path.endsWith(".css"))
    return view.read(path);
  const text2 = view.read(path);
  const css = cssIn(path, text2);
  if (!/\.[cm]?[jt]sx?$/.test(path))
    return css;
  return withMantineCss(path, text2, css, (file) => {
    try {
      return view.exists(file) ? view.read(file) : void 0;
    } catch {
      return void 0;
    }
  });
}
var mediaKey = (query) => query.toLowerCase().replace(/^@media\s*/, "").replace(/\s+/g, "");
var isSupported = (query) => !/^\s*not\b|-(?:moz|ms|webkit|apple|o)-/i.test(query);
function conditions(rule2) {
  const found = [];
  let parent = rule2.parent;
  while (parent && parent.type !== "root") {
    if (parent.type === "atrule") {
      const { name, params } = parent;
      if (name === "media")
        found.push(mediaKey(params));
      else if (name !== "layer" && !(name === "supports" && isSupported(params)))
        found.push(void 0);
    }
    parent = parent.parent;
  }
  return found;
}
function selectorsIn(rule2) {
  let parent = rule2.parent;
  while (parent && parent.type !== "root" && parent.type !== "rule")
    parent = parent.parent;
  if (parent?.type !== "rule")
    return rule2.selectors;
  return selectorsIn(parent).flatMap((outer) => rule2.selectors.map((own) => own.includes("&") ? own.replaceAll("&", outer) : `${outer} ${own}`));
}
var ROOT = /^(?:(?::root|:host|html|body)(?:[:[.(][^\s>+~]*)?|\*|::backdrop|:where\(:root\)|:where\(:host\))$/;
var selectorsOf = ({ selector }) => [selector ?? []].flat().map(normalize);
var namesIn = (rule2) => [...rule2.params.replace(/var\([^)]*\)/g, "").matchAll(/(?<![\w-])--[\w-]+/g)].map(([name]) => name);
function declaredIn(files, view = disk) {
  return readAll(files, view).names;
}
function withImports(files, view = disk) {
  return readAll(files, view).visited;
}
function readAll(files, view) {
  const names = /* @__PURE__ */ new Set();
  const visited = /* @__PURE__ */ new Set();
  const visit2 = (file) => {
    const path = (0, import_node_path5.resolve)(file);
    if (visited.has(path) || !view.exists(path))
      return;
    visited.add(path);
    const root2 = postcss_default.parse(cssOf(path, view), { from: path });
    root2.walkAtRules("import", (rule2) => {
      const target = rule2.params.match(IMPORT2)?.[1];
      if (target && !/^[a-z]+:/i.test(target))
        visit2((0, import_node_path5.resolve)((0, import_node_path5.dirname)(path), target));
    });
    root2.walkAtRules(/^(?:property|mixin|include|apply)$/, (rule2) => {
      for (const name of namesIn(rule2))
        names.add(name);
    });
    root2.walkDecls(/^--/, (declaration) => void names.add(declaration.prop));
  };
  files.forEach(visit2);
  return { names, visited };
}
function loadThemeLayers(files, themes, view = disk) {
  const layers = new Map(themes.map((theme) => [theme.name, /* @__PURE__ */ new Map()]));
  const selectorsFor = (theme) => selectorsOf(theme).map(canonical);
  const inBase = themes[0] ? selectorsFor(themes[0]) : [];
  const strength = new Map(themes.map(({ name }) => [name, /* @__PURE__ */ new Map()]));
  const places = themes.map((theme) => {
    const own = selectorsFor(theme);
    return {
      name: theme.name,
      media: theme.media === void 0 ? void 0 : mediaKey(theme.media),
      selectors: new Set(theme.media !== void 0 && own.length === 0 ? inBase : own)
    };
  });
  const visited = /* @__PURE__ */ new Set();
  const shared = /* @__PURE__ */ new Map();
  const otherThan = (selector) => {
    const not = selector.match(/^:root:not\(([^()]+)\)$/)?.[1];
    if (!not || places.length !== 2)
      return selector;
    const inner = canonical(not);
    const index = places.findIndex(({ media, selectors }) => media === void 0 && selectors.has(inner));
    const other = places[1 - index];
    return index === -1 || other.media !== void 0 ? selector : [...other.selectors][0] ?? selector;
  };
  const visit2 = (file) => {
    const path = (0, import_node_path5.resolve)(file);
    if (visited.has(path))
      return;
    visited.add(path);
    if (!view.exists(path))
      throw new Error(`CSS file not found: ${path}`);
    const root2 = postcss_default.parse(cssOf(path, view), { from: path });
    root2.walkAtRules("import", (rule2) => {
      const target = rule2.params.match(IMPORT2)?.[1];
      if (!target || /^[a-z]+:/i.test(target))
        return;
      const imported = (0, import_node_path5.resolve)((0, import_node_path5.dirname)(path), target);
      if (view.exists(imported))
        visit2(imported);
    });
    root2.walkRules((rule2) => {
      const around = conditions(rule2);
      if (around.length > 1 || around.some((query) => query === void 0))
        return;
      const written = selectorsIn(rule2).map((selector) => ({ is: otherThan(canonical(selector)), weight: specificity(selector) }));
      const declaring = places.flatMap(({ name, media, selectors }) => {
        const matching = written.filter(({ is }) => selectors.has(is));
        if (media !== around[0] || matching.length === 0)
          return [];
        return [{ layer: layers.get(name), weights: strength.get(name), weight: Math.max(...matching.map(({ weight }) => weight)) }];
      });
      if (declaring.length === 0)
        return;
      const base = places[0];
      const isShared = !!base && base.media === void 0 && written.some(({ is }) => /^(?::root|:host|body|\*)$/.test(is) && base.selectors.has(is));
      const read = (node) => {
        if (node.type === "atrule" && (node.name === "layer" || node.name === "supports" && isSupported(node.params)))
          node.each(read);
        if (node.type !== "decl" || !node.prop.startsWith("--"))
          return;
        const declaration = {
          name: node.prop,
          value: node.value.trim(),
          file: path,
          line: node.source?.start?.line ?? 0,
          endLine: node.source?.end?.line ?? 0
        };
        for (const { layer, weights, weight } of declaring) {
          if ((weights.get(node.prop) ?? 0) > weight)
            continue;
          weights.set(node.prop, weight);
          layer.set(node.prop, declaration);
        }
        if (isShared)
          shared.set(node.prop, declaration);
      };
      rule2.each(read);
    });
  };
  for (const file of files)
    visit2(file);
  const baseLayer = themes[0] ? layers.get(themes[0].name) : void 0;
  for (const [name, declaration] of shared) {
    if (baseLayer?.get(name) === declaration)
      continue;
    for (const theme of themes.slice(1)) {
      const layer = layers.get(theme.name);
      if (!layer.has(name))
        layer.set(name, declaration);
    }
  }
  return layers;
}

// packages/core/dist/rules/styles.js
var import_node_path6 = require("node:path");
var import_postcss_value_parser2 = __toESM(require_lib(), 1);

// packages/core/dist/match.js
var kebab2 = (name) => name.replace(/([a-z\d])([A-Z])/g, "$1-$2").toLowerCase();
function matches(name, pattern) {
  if (!pattern.includes("*"))
    return name === pattern;
  const source = pattern.split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${source}$`).test(name);
}
var matchesAny = (name, patterns) => patterns.some((pattern) => matches(name, pattern));

// packages/core/dist/allow.js
function isAllowed(allow, found) {
  return allow.some((entry) => {
    const parts = ["rule", "name", "file", "value"].filter((part) => entry[part] !== void 0);
    return parts.length > 0 && parts.every((part) => {
      const actual = found[part];
      return actual !== void 0 && matches(actual, entry[part]);
    });
  });
}

// packages/core/dist/named-colors.js
var COLOR_NAMES = new Map("aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkslategrey 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dimgrey 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightgrey d3d3d3 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightslategrey 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 slategrey 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32".match(/[a-z]+ [\da-f]{6}/g).map((pair) => {
  const [name, hex] = pair.split(" ");
  return [name, `#${hex}`];
}));
var NAMED_COLORS = new Set(COLOR_NAMES.keys());

// packages/core/dist/color.js
var COLOR_FUNCTION = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
var HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
var THEME_NEUTRAL = /* @__PURE__ */ new Set(["transparent", "currentcolor", "inherit", "initial", "unset", "none"]);
function isThemeableColor(value) {
  const trimmed = value.trim();
  if (THEME_NEUTRAL.has(trimmed.toLowerCase()))
    return false;
  if (/^light-dark\(/i.test(trimmed))
    return false;
  if (/\(\s*from\s+(?:currentcolor|var\()/i.test(trimmed))
    return false;
  if (alphaOf(trimmed) === 0)
    return false;
  return HEX.test(trimmed) || COLOR_NAMES.has(trimmed.toLowerCase()) || COLOR_FUNCTION.test(trimmed) && isOneCall(trimmed);
}
function alphaOf(value) {
  if (HEX.test(value)) {
    const digits = value.slice(1);
    if (digits.length === 4)
      return parseInt(digits[3] + digits[3], 16) / 255;
    if (digits.length === 8)
      return parseInt(digits.slice(6), 16) / 255;
    return 1;
  }
  const call = value.match(/^(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)a?\(([^()]*)\)$/i);
  if (!call)
    return void 0;
  const [channels, alpha] = call[1].split("/");
  const last = alpha ?? (channels.split(",").length === 4 ? channels.split(",")[3] : void 0);
  return last === void 0 ? 1 : unit(last.trim(), 1);
}
function isShade(value) {
  const trimmed = value.trim().toLowerCase();
  const alpha = alphaOf(trimmed);
  if (alpha === void 0 || alpha >= 1)
    return false;
  if (HEX.test(trimmed))
    return /^#(?:0{3}|f{3}|0{6}|f{6})(?:.|..)$/.test(trimmed);
  return /^rgba?\(\s*(?:0[\s,]+0[\s,]+0|255[\s,]+255[\s,]+255)[\s,/]/.test(trimmed);
}
function isOneCall(value) {
  let depth = 0;
  for (let index = value.indexOf("("); index < value.length; index++) {
    if (value[index] === "(")
      depth++;
    else if (value[index] === ")" && --depth === 0)
      return index === value.length - 1;
  }
  return false;
}
function isColorObject(value) {
  const object = value;
  return typeof object?.colorSpace === "string" && Array.isArray(object.components);
}
function cssColor({ colorSpace, components, alpha = 1 }) {
  const parts = components.map((part) => typeof part === "number" ? part : "none");
  const suffix = alpha === 1 ? "" : ` / ${String(alpha)}`;
  const call = (name, values) => `${name}(${values.join(" ")}${suffix})`;
  const percent = (part) => typeof part === "number" ? `${part}%` : part;
  switch (colorSpace) {
    case "srgb": {
      const bytes = parts.map((part) => typeof part === "number" ? Math.round(part * 255) : part);
      const inGamut = bytes.every((byte) => typeof byte === "number" && byte >= 0 && byte <= 255);
      if (!inGamut || alpha !== 1)
        return call("rgb", bytes);
      return `#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
    }
    case "hsl":
    case "hwb":
      return call(colorSpace, [parts[0], percent(parts[1]), percent(parts[2])]);
    case "lab":
    case "lch":
    case "oklab":
    case "oklch":
      return call(colorSpace, parts);
    default:
      return call("color", [colorSpace, ...parts]);
  }
}
var clamp = (value) => Math.min(1, Math.max(0, value));
var toByte = (channel) => Math.round(255 * (channel <= 31308e-7 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055));
var toLinear = (channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
function parseHex(hex) {
  let digits = hex.slice(1);
  if (digits.length <= 4)
    digits = [...digits].map((digit) => digit + digit).join("");
  if (digits.length === 8 && digits.slice(6).toLowerCase() !== "ff")
    return void 0;
  const channel = (at2) => toLinear(parseInt(digits.slice(at2, at2 + 2), 16) / 255);
  return [channel(0), channel(2), channel(4)];
}
function unit(part, whole) {
  return part.endsWith("%") ? parseFloat(part) / 100 : parseFloat(part) / whole;
}
var TURN = { deg: 360, grad: 400, rad: 2 * Math.PI, turn: 1 };
function hueDegrees(part) {
  if (part === "none")
    return 0;
  const angle = part.match(/^([-+.\de]+?)(deg|grad|rad|turn)?$/i);
  if (!angle)
    return NaN;
  const degrees = parseFloat(angle[1]) / TURN[(angle[2] ?? "deg").toLowerCase()] * 360;
  return (degrees % 360 + 360) % 360;
}
function hslToLinear(hue, saturation, lightness) {
  const spread = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset) => {
    const k = (offset + hue / 30) % 12;
    return toLinear(clamp(lightness - spread * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [channel(0), channel(8), channel(4)];
}
function oklabToLinear(lightness, a, b) {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  ];
}
function parseOpaque(value) {
  const trimmed = value.trim().toLowerCase();
  const named = COLOR_NAMES.get(trimmed);
  if (named)
    return parseHex(named);
  if (HEX.test(trimmed))
    return parseHex(trimmed);
  const call = trimmed.match(/^(rgb|hsl|oklab|oklch)a?\(([^()]*)\)$/);
  if (!call)
    return void 0;
  const parts = call[2].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3 || parts.length > 4)
    return void 0;
  if (parts[3] !== void 0 && unit(parts[3], 1) !== 1)
    return void 0;
  const [first, second, third] = parts.map((part) => part === "none" ? "0" : part);
  let rgb;
  if (call[1] === "rgb") {
    rgb = [first, second, third].map((part) => toLinear(clamp(unit(part, 255))));
  } else if (call[1] === "hsl") {
    rgb = hslToLinear(hueDegrees(first), clamp(unit(second, 100)), clamp(unit(third, 100)));
  } else if (call[1] === "oklab") {
    const axis = (part) => part.endsWith("%") ? unit(part, 1) * 0.4 : parseFloat(part);
    rgb = oklabToLinear(unit(first, 1), axis(second), axis(third));
  } else {
    const chroma = second.endsWith("%") ? unit(second, 1) * 0.4 : parseFloat(second);
    const radians = hueDegrees(third) * Math.PI / 180;
    rgb = oklabToLinear(unit(first, 1), chroma * Math.cos(radians), chroma * Math.sin(radians));
  }
  return rgb.every(Number.isFinite) ? rgb : void 0;
}
function colorKey(value) {
  const rgb = parseOpaque(value);
  return rgb ? rgb.map(toByte).join(" ") : value.toLowerCase().replace(/\s+/g, "");
}
function luminance(value) {
  const rgb = parseOpaque(value);
  return rgb && 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function isVivid(value) {
  const rgb = parseOpaque(value);
  return !!rgb && (Math.max(...rgb) - Math.min(...rgb)) / Math.max(...rgb, 1e-3) > 0.6;
}
var WHITE_PAGE = 1;
var DARK_PAGE = 6e-3;
var SHOWS = 3;
function showsOnBoth(value) {
  const light = luminance(value);
  return light !== void 0 && contrast(light, WHITE_PAGE) >= SHOWS && contrast(light, DARK_PAGE) >= SHOWS;
}
var isTranslucent = (value) => (alphaOf(value.trim()) ?? 1) < 1 || /\btransparent\b/i.test(value) || // An opacity worked out from others, as in `hsl(0deg 0% 100% / var(--faint))`.
/^[a-z]+\([^()]*(?:\([^()]*\)[^()]*)*\/\s*[^)]/i.test(value.trim()) && !/\/\s*(?:1|100%)\s*\)$/.test(value.trim());
function withoutAlpha(value) {
  const trimmed = value.trim().toLowerCase();
  if (HEX.test(trimmed))
    return trimmed.length === 5 ? trimmed.slice(0, 4) : trimmed.slice(0, 7);
  const call = trimmed.match(/^([a-z]+)\(([^()]*)\)$/);
  if (!call)
    return trimmed;
  const channels = call[2].split("/")[0].split(/[\s,]+/).filter(Boolean);
  return `${call[1].replace(/^(rgb|hsl)a$/, "$1")}(${channels.slice(0, 3).join(" ")})`;
}
function isNeutral(value) {
  const rgb = parseOpaque(withoutAlpha(value));
  if (!rgb)
    return false;
  const bytes = rgb.map(toByte);
  return Math.max(...bytes) - Math.min(...bytes) <= 12;
}
var isBright = (value) => isVivid(value) && luminance(value) > 0.18;
function contrast(a, b) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// packages/core/dist/palette.js
var STEP = /-(a?\d{1,4}a?)$/;
var JOINED = /(?<=[a-z])(\d{1,3})$/;
var HUES = /* @__PURE__ */ new Set([
  ...NAMED_COLORS,
  ..."slate zinc stone mauve sage sand bronze gold amber emerald jade grass mint sky cobalt iris ruby rose ink charcoal cream onyx".split(" ")
]);
function findHues(names) {
  const steps = /* @__PURE__ */ new Map();
  for (const name of names) {
    if (STEP.test(name))
      steps.set(name.replace(STEP, ""), (steps.get(name.replace(STEP, "")) ?? 0) + 1);
  }
  const joined = /* @__PURE__ */ new Map();
  for (const name of names) {
    if (JOINED.test(name))
      joined.set(name.replace(JOINED, ""), (joined.get(name.replace(JOINED, "")) ?? 0) + 1);
  }
  return /* @__PURE__ */ new Set([
    ...[...steps].filter(([, count2]) => count2 >= 3).map(([hue]) => hue),
    // More of these, since `--heading1` to `--heading6` isn't a hue.
    ...[...joined].filter(([, count2]) => count2 >= 8).map(([hue]) => hue)
  ]);
}
function isPaletteColor(name, hues, configured = []) {
  if (matchesAny(name, configured))
    return true;
  if (STEP.test(name) && hues.has(name.replace(STEP, "")))
    return true;
  if (JOINED.test(name) && hues.has(name.replace(JOINED, "")))
    return true;
  const words2 = kebab2(name).replace(STEP, "").replace(/^--/, "").split("-");
  while (words2.length > 1 && /^(?:light|lighter|lightest|dark|darker|darkest)$/.test(words2.at(-1)))
    words2.pop();
  return HUES.has(words2.at(-1).replace(/\d+$/, ""));
}

// packages/core/dist/resolve.js
var ThemeResolver = class {
  layers;
  baseTheme;
  constructor(layers, baseTheme) {
    this.layers = layers;
    this.baseTheme = baseTheme;
  }
  declaration(name, theme) {
    return this.layers.get(theme)?.get(name) ?? this.layers.get(this.baseTheme)?.get(name);
  }
  resolve(name, theme) {
    const result = { value: "", chain: [], unresolved: [] };
    result.value = this.reference(name, void 0, theme, result, []);
    return result;
  }
  resolveValue(value, theme) {
    const result = { value: "", chain: [], unresolved: [] };
    result.value = this.substitute(value, theme, result, []);
    return result;
  }
  reference(name, fallback, theme, result, stack) {
    if (stack.includes(name)) {
      result.unresolved.push(name);
      return `var(${name})`;
    }
    const declaration = this.declaration(name, theme);
    if (declaration) {
      if (!result.chain.includes(name))
        result.chain.push(name);
      return this.substitute(declaration.value, theme, result, [...stack, name]);
    }
    if (fallback !== void 0)
      return this.substitute(fallback, theme, result, stack);
    result.unresolved.push(name);
    return `var(${name})`;
  }
  /** Replaces every `var(--name, fallback)` in a value, recursively. */
  substitute(value, theme, result, stack) {
    let out = "";
    let index = 0;
    while (index < value.length) {
      const start = value.indexOf("var(", index);
      if (start === -1) {
        out += value.slice(index);
        break;
      }
      out += value.slice(index, start);
      let depth = 0;
      let comma = -1;
      let end = start + 3;
      for (; end < value.length; end++) {
        const char = value[end];
        if (char === "(")
          depth++;
        else if (char === ")") {
          depth--;
          if (depth === 0)
            break;
        } else if (char === "," && depth === 1 && comma === -1)
          comma = end;
      }
      const name = value.slice(start + 4, comma === -1 ? end : comma).trim();
      const fallback = comma === -1 ? void 0 : value.slice(comma + 1, end).trim();
      out += this.reference(name, fallback, theme, result, stack);
      index = end + 1;
    }
    return out.replace(/\s+/g, " ").trim();
  }
};

// packages/core/dist/scheme.js
var import_postcss_value_parser = __toESM(require_lib(), 1);
var isDark = (theme) => theme.scheme ? theme.scheme === "dark" : /dark/i.test(theme.name);
var hasLightDark = (value) => /\blight-dark\(/i.test(value);
function pickScheme(value, dark) {
  const parsed = (0, import_postcss_value_parser.default)(value);
  const pick = (nodes) => nodes.map((node) => {
    if (node.type !== "function")
      return import_postcss_value_parser.default.stringify(node);
    if (node.value.toLowerCase() !== "light-dark")
      return `${node.value}(${pick(node.nodes)})`;
    const comma = node.nodes.findIndex((part) => part.type === "div" && part.value === ",");
    if (comma === -1)
      return import_postcss_value_parser.default.stringify(node);
    return pick(dark ? node.nodes.slice(comma + 1) : node.nodes.slice(0, comma)).trim();
  }).join("");
  return pick(parsed.nodes);
}

// packages/core/dist/themes.js
var NAMES_THEME = /(?:^|[\s.>+~(])(?:\.(?:[\w-]+-)?(dark|light)(?:-(?:mode|theme))?(?![\w-])|\[[\w-]+[~|^$*]?=\s*['"]?(dark|light)\b[^\]]*\])/i;
function themesIn(config) {
  const own = config.themes.map((theme) => ({
    theme,
    selectors: selectorsOf(theme).map(canonical).filter((selector) => !ROOT.test(selector))
  }));
  const themed = [...new Set(own.flatMap(({ selectors }) => selectors))];
  const attributes = [...new Set(themed.flatMap((selector) => selector.match(/\[[\w-]+/g) ?? []))];
  const isThemed = ({ context, within }) => context.some((rule2) => /prefers-color-scheme|^mixin (?:where-)?(?:light|dark)\b/.test(rule2)) || within.some((rule2) => NAMES_THEME.test(rule2) || themed.some((selector) => normalize(rule2).includes(selector)) || attributes.some((name) => rule2.includes(name)));
  const themesOf = (declaration) => {
    if (!isThemed(declaration))
      return config.themes.map(({ name }) => name);
    const { context, within } = declaration;
    const named = own.filter(({ selectors }) => selectors.some((selector) => within.some((rule2) => normalize(rule2).replace(/:not\([^()]*\)/g, "").includes(selector))));
    if (named.length)
      return named.map(({ theme }) => theme.name);
    const schemes = [
      ...context.map((rule2) => rule2.match(/prefers-color-scheme:\s*(dark|light)/)?.[1] ?? rule2.match(/^mixin (?:where-)?(light|dark)\b/)?.[1]),
      ...within.map((rule2) => {
        const match = rule2.replace(/:not\([^()]*\)/g, "").match(NAMES_THEME);
        return (match?.[1] ?? match?.[2])?.toLowerCase();
      })
    ].filter((scheme) => scheme !== void 0);
    if (new Set(schemes).size !== 1)
      return void 0;
    return config.themes.filter((theme) => isDark(theme) === (schemes[0] === "dark")).map(({ name }) => name);
  };
  const isElsewhere = ({ context }) => context.some((rule2) => /\bprint\b|forced-colors/.test(rule2));
  const bareSelector = (rule2) => [...themed, ...attributes.map((name) => new RegExp(`\\${name}[^\\]]*\\]`, "g"))].reduce((left, part) => left.replaceAll(part, ""), normalize(rule2)).replace(new RegExp(NAMES_THEME, "gi"), " ").replace(/:(?:where|is|not|host-context|global|deep)\(\s*\)/g, "").replace(/(^|[\s,])(?::root|html|body|:host)(?=[\s,]|$)/g, "$1").replace(/&/g, "").replace(/\s+/g, " ").trim();
  const placeOf = ({ file, property, within }) => {
    const [family = property] = property.match(/^(?:border|background|outline|text-decoration)(?!-radius|-width|-style)/) ?? [];
    return [file, family, ...within.map(bareSelector).filter(Boolean)].join(" | ");
  };
  const isThemeSelector = (selector) => themed.includes(canonical(selector));
  return { isThemed, isElsewhere, isThemeSelector, themesOf, bareSelector, placeOf };
}

// packages/core/dist/roles.js
var ROLES = [
  [/^(?:text|foreground|fg|label|icon|link)$/, "text"],
  [/^(?:background|bg|surface|canvas)$/, "background"],
  [/^(?:border|outline|divider)$/, "border"]
];
var STATE = /^(?:disabled|hover|active|pressed|selected|focus|focused|invalid|checked|visited|inverse)$/;
var words = (name) => kebab2(name).split(/[-_]+/).filter(Boolean);
function roleOfToken(name) {
  let role;
  for (const word of words(name))
    role = ROLES.find(([pattern]) => pattern.test(word))?.[1] ?? role;
  return role;
}
function stateOfToken(name) {
  return words(name).find((word) => STATE.test(word));
}
var HUE = "white|black|gr[ae]y|red|orange|yellow|green|teal|cyan|blue|indigo|violet|purple|pink|lime|amber|emerald|sky|rose|fuchsia|magenta|slate|zinc|stone|mauve|sage|olive|sand|ruby|crimson|plum|tomato|jade|grass|mint|iris|gold|bronze|brown|navy|maroon|silver|charcoal";
var GENERAL = new RegExp(`^(?:[a-z]?\\d+|(?:dark|light|mid|deep|pale)?(?:${HUE})|colou?rs?|c|clr|palette|base|default|primary|secondary|tertiary|accent|brand|neutrals?|contrast|emphasis|semantic|global|core|ref|sys|system|theme|ui|main|normal|regular|plain|basic|light|lighter|lightest|dark|darker|darkest|soft|softer|softest|muted?|subtle|strong|stronger|bold|bright|brighter|dim|dimmed|faint|pale|deep|vivid|solid|alpha|tint|shade|weak|heavy|low|lower|lowest|high|higher|highest|medium|mid|min|max|\\d*x[sl]|sm|md|lg|plus|minus|level|step|scale|elv|elevated|raised|sunken|text|foreground|fg|label|icon|link|background|bg|surface|canvas|border|outline|divider|body|page|content|ink|line|stroke|fill|font|on|inverse|inverted|reverse|success|warning|warn|danger|error|info|information|caution|note|tip|positive|negative|critical|attention|notice|important|hover|active|pressed|focus|focused|disabled|selected|checked|visited|invalid|valid|rgb|hsl|transparent|opaque)$`);
function isForAThing(name, prefixes) {
  const parts = words(name);
  if (parts.length > 1 && prefixes.has(parts[0]))
    parts.shift();
  return parts.some((word) => !GENERAL.test(word));
}
function prefixesOf(names) {
  const counts = /* @__PURE__ */ new Map();
  for (const name of names) {
    const first = words(name)[0];
    if (first)
      counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  const [top] = [...counts].sort((a, b) => b[1] - a[1]);
  let total = 0;
  for (const count2 of counts.values())
    total += count2;
  return new Set(top && top[1] >= 2 && (top[1] >= 8 || top[1] * 2 > total) ? [top[0]] : []);
}
function roleOfProperty(property) {
  const name = property.toLowerCase();
  if (name.startsWith("--"))
    return roleOfToken(name);
  if (/^(?:color|caret-color|text-decoration(?:-color)?|text-emphasis-color)$/.test(name))
    return "text";
  if (/^background(?:-color|-image)?$/.test(name))
    return "background";
  if (/^(?:border(?:-\w+)*|outline|column-rule)(?:-color)?$/.test(name) && !/radius|width|style|spacing/.test(name)) {
    return "border";
  }
  return void 0;
}
function suits(name, role, state) {
  const own = roleOfToken(name);
  let score = 0;
  if (role && own)
    score += own === role ? 4 : -4;
  const ownState = stateOfToken(name);
  if (ownState && ownState !== state)
    score -= 3;
  return score;
}

// packages/core/dist/scales.js
var DEFAULT_SCALES = {
  space: ["--space-*", "--spacing-*"],
  radius: ["--radius-*", "--border-radius-*", "--rounded-*"],
  fontSize: ["--font-size-*"],
  iconSize: ["--size-icon-*", "--icon-size-*"],
  fontWeight: ["--font-weight-*"],
  lineHeight: ["--line-height-*", "--font-line-height-*", "--leading-*"],
  duration: ["--duration-*", "--motion-duration-*"],
  easing: ["--easing-*", "--ease-*", "--motion-easing-*"],
  shadow: ["--shadow-*", "--elevation-*"],
  zIndex: ["--z-index-*", "--z-*"]
};
var SCALE_LABEL = {
  space: "spacing",
  radius: "radius",
  fontSize: "font size",
  iconSize: "icon size",
  fontWeight: "font weight",
  lineHeight: "line height",
  duration: "duration",
  easing: "easing",
  shadow: "shadow",
  zIndex: "z-index"
};
var PROPERTIES = [
  [/^(?:scroll-)?(?:margin|padding)(?:-|$)/, ["space"]],
  [/^(?:grid-)?(?:row-|column-)?gap$/, ["space"]],
  [/^border(?:-\w+)*-radius$/, ["radius"]],
  // Icons are usually drawn in em, so a font size is how one is sized.
  [/^font-size$/, ["fontSize", "iconSize"]],
  [/^font-weight$/, ["fontWeight"]],
  [/^line-height$/, ["lineHeight"]],
  [/^(?:transition|animation)$/, ["duration", "easing"]],
  [/^(?:transition|animation)-(?:duration|delay)$/, ["duration"]],
  [/^(?:transition|animation)-timing-function$/, ["easing"]],
  [/^box-shadow$/, ["shadow"]],
  [/^z-index$/, ["zIndex"]]
];
function scalesOf(property) {
  return PROPERTIES.find(([pattern]) => pattern.test(property))?.[1] ?? [];
}
var OWN = [
  [/-(?:padding|margin|gap)(?:-(?:x|y|block|inline|top|right|bottom|left|start|end))*$/, ["space"]],
  [/-(?:border-)?radius$/, ["radius"]],
  [/-font-size$/, ["fontSize"]],
  [/-font-weight$/, ["fontWeight"]],
  [/-line-height$/, ["lineHeight"]],
  [/-z-index$/, ["zIndex"]]
];
function scalesOfOwn(name) {
  return OWN.find(([pattern]) => pattern.test(kebab2(name)))?.[1] ?? [];
}
function commonPrefix(names) {
  const counts = /* @__PURE__ */ new Map();
  for (const name of names) {
    const first = name.match(/^--[a-z\d]+-/i)?.[0];
    if (first)
      counts.set(first, (counts.get(first) ?? 0) + 1);
  }
  const [prefix, count2] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? ["", 0];
  return count2 > names.length / 2 ? prefix : "";
}
function measure(value, rem = 16) {
  const product = value.trim().match(/^calc\(\s*([\d.]+)(px|rem|ms|s)?\s*\*\s*([\d.]+)(px|rem|ms|s)?\s*\)$/i);
  if (product) {
    const [, one, unitOfOne, two, unitOfTwo] = product;
    const size = !unitOfOne || !unitOfTwo ? measure(`1${unitOfOne ?? unitOfTwo ?? ""}`, rem) : void 0;
    return size && { ...size, amount: size.amount * parseFloat(one) * parseFloat(two) };
  }
  const match = value.trim().match(/^([-+]?(?:\d+\.?\d*|\.\d+))(px|rem|ms|s)?$/i);
  if (!match)
    return void 0;
  const amount = parseFloat(match[1]);
  switch (match[2]?.toLowerCase()) {
    case "px":
      return { kind: "length", amount };
    case "rem":
      return { kind: "length", amount: amount * rem };
    case "ms":
      return { kind: "time", amount };
    case "s":
      return { kind: "time", amount: amount * 1e3 };
    default:
      return { kind: "number", amount };
  }
}
var plain2 = (value) => value.toLowerCase().replace(/\s+/g, " ").replace(/\s*,\s*/g, ",").replace(/\(\s+|\s+\)/g, (edge) => edge.trim()).replace(/(^|[^\d.])0+(?=\.\d)/g, "$1").trim();
var Scales = class {
  configured;
  rem;
  tokens = /* @__PURE__ */ new Map();
  patterns;
  members = /* @__PURE__ */ new Map();
  constructor(names, resolver, baseTheme, configured = {}, rem = 16) {
    this.configured = configured;
    this.rem = rem;
    this.patterns = { ...DEFAULT_SCALES, ...configured };
    const all = [...names];
    const prefix = commonPrefix(all);
    const multipliers = /* @__PURE__ */ new Set();
    const TIMES_LENGTH = /var\((--[\w-]+)\)\s*\*\s*[\d.]+(?:rem|em|px)\b|[\d.]+(?:rem|em|px)\s*\*\s*var\((--[\w-]+)\)/g;
    for (const name of all) {
      for (const match of resolver.declaration(name, baseTheme)?.value.matchAll(TIMES_LENGTH) ?? []) {
        multipliers.add(match[1] ?? match[2]);
      }
    }
    for (const [scale, patterns] of Object.entries(this.patterns)) {
      const isOn = (name) => matchesAny(name, patterns);
      const isOnKebab = (name) => !/-trim(?:-|$)/.test(name) && isOn(kebab2(name));
      const isOnWithout = (name) => isOnKebab(name.replace(prefix, "--"));
      const byName = configured[scale] ? isOn : !prefix || all.some(isOnKebab) ? isOnKebab : isOnWithout;
      const member2 = scale === "lineHeight" && !configured[scale] ? (name) => byName(name) && !multipliers.has(name) : byName;
      this.members.set(scale, member2);
      const tokens = all.filter(member2).map((name) => {
        const { value } = resolver.resolve(name, baseTheme);
        return { name, value, measure: measure(value, rem) };
      });
      this.tokens.set(scale, tokens);
    }
  }
  on(scale) {
    return this.tokens.get(scale) ?? [];
  }
  /** One size isn't a scale, unless the config says it is: what it's for isn't everything that size. */
  isScale(scale) {
    if (scale === "easing" || scale === "shadow")
      return this.on(scale).length > 0;
    return new Set(this.on(scale).map(({ value }) => plain2(value))).size >= (this.configured[scale] ? 1 : 2);
  }
  /** The name patterns of every scale. */
  all() {
    return this.patterns;
  }
  /** The scales a token is on. */
  of(name) {
    return Object.keys(this.patterns).filter((scale) => this.members.get(scale)(name));
  }
  /** The tokens with exactly this value, ignoring a minus sign. */
  matching(scale, value) {
    const wanted = measure(value, this.rem);
    return this.on(scale).filter((token) => {
      if (!wanted || !token.measure)
        return plain2(token.value) === plain2(value);
      return token.measure.kind === wanted.kind && Math.abs(token.measure.amount - Math.abs(wanted.amount)) < 5e-3;
    });
  }
  /** The token this is within a hair of. */
  almost(scale, value) {
    const wanted = measure(value, this.rem);
    const token = this.nearest(scale, value);
    if (!wanted || !token)
      return void 0;
    const off = Math.abs(token.measure.amount - Math.abs(wanted.amount));
    const round = scale === "radius" && wanted.amount >= 100 && token.measure.amount >= 100;
    return off >= 5e-3 && (round || off <= token.measure.amount * 0.03) ? token : void 0;
  }
  /** The token whose size is closest, other than none at all. */
  nearest(scale, value) {
    const wanted = measure(value, this.rem);
    if (!wanted)
      return void 0;
    const round = scale === "radius" && wanted.amount >= 100;
    const distance2 = (token) => round ? -token.measure.amount : Math.abs(token.measure.amount - Math.abs(wanted.amount));
    return this.on(scale).filter((token) => token.measure?.kind === wanted.kind && token.measure.amount !== 0).sort((a, b) => distance2(a) - distance2(b))[0];
  }
};

// packages/core/dist/rules/styles.js
var RAW_COLOR = "raw-color";
var PRIMITIVE_COLOR = "primitive-color";
var OFF_SCALE = "off-scale";
var WRONG_SCALE = "wrong-scale";
var UNKNOWN_TOKEN = "unknown-token";
var WRONG_ROLE = "wrong-role";
var COLOR_PROPERTY = /^(?:color|-webkit-text-fill-color|-webkit-text-stroke(?:-color)?|background(?:-color|-image)?|border(?:-\w+)*(?:-color)?|outline(?:-color)?|fill|stroke|box-shadow|text-shadow|filter|caret-color|accent-color|text-decoration(?:-color)?|text-emphasis-color|column-rule(?:-color)?|stop-color|flood-color|scrollbar-color)$/;
var OVERLAY = /^(?:box-shadow|text-shadow|filter|backdrop-filter|background-image|--.*(?:shadow|gradient|overlay|highlight).*)$/i;
var PURE_HUES = /#(?:f00|ff0|0f0|0ff|00f|f0f|ff0000|ffff00|00ff00|00ffff|0000ff|ff00ff)\b|\b(?:red|yellow|lime|cyan|aqua|blue|magenta|fuchsia)\b|rgb\(\s*(?:255|0)[\s,]+(?:255|0)[\s,]+(?:255|0)\s*\)/gi;
var PURE = new RegExp(`^(?:${PURE_HUES.source.replaceAll("\\b", "")})$`, "i");
var PLAIN = new Set(["#000000", "#ffffff"].map(colorKey));
var FIXED = /(?:^|[.\s-])(?:charts?|brands?|logo|avatar|swatch|mockup|rainbow)(?![a-z])/i;
var SYNTAX = /\.(?:token|hljs(?:-[\w-]+)?|shiki|prism|line-numbers(?:-rows)?)(?![\w-])|\[class\*=["']?language-/i;
var COLOR_CLASS = /[.-](?:black|white|gr[ea]y|dark|light)(?:-\w+)?(?![\w-])/i;
var BLACK_OR_WHITE = /^(?:#0{3}|#0{6}|#f{3}|#f{6}|black|white)$/i;
var THEME_SIZE = 6;
var SYSTEM_COLOR = /^(?:AccentColor(?:Text)?|ActiveText|Button(?:Border|Face|Text)|Canvas(?:Text)?|Field(?:Text)?|GrayText|Highlight(?:Text)?|LinkText|Mark(?:Text)?|SelectedItem(?:Text)?|VisitedText)$/i;
var isSystemColor = (written, property) => SYSTEM_COLOR.test(written) || /^outline/.test(property) && /^-webkit-focus-ring-color$/i.test(written);
var EASING_WORD = /^ease(?:-in)?(?:-out)?$/i;
var COLOR_CALL = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)$/i;
var KEYWORD_PARENT = /^(?:var|url|env|attr|calc|min|max|clamp)$/i;
var isTrivial = (scale, amount) => {
  if (amount === 0)
    return true;
  if (scale === "space" || scale === "radius")
    return Math.abs(amount) === 1;
  if (scale === "lineHeight")
    return amount === 1;
  if (scale === "zIndex")
    return Math.abs(amount) < 100;
  return false;
};
var KIND = {
  space: "length",
  radius: "length",
  fontSize: "length",
  iconSize: "length",
  fontWeight: "number",
  lineHeight: "number",
  duration: "time",
  zIndex: "number"
};
var MANY = 10;
var ENOUGH = 3;
var PLENTY = 10;
var READABLE = 3;
var LEGIBLE = 4.5;
var PALE = 0.7;
var DEEP = 0.1;
var MOSTLY = 3;
var OWN2 = 2;
var DARK_PAGE2 = 6e-3;
var BUNDLE = 5e3;
var NONE = { tokens: 0, written: 0 };
var SCALES = Object.keys(SCALE_LABEL);
var unique = (items) => [...new Set(items)];
var either2 = (names) => names.join(" or ");
var isText = (property, role) => role === "text" || !role && /^(?:fill|stroke)$|^--.*-color$/.test(kebab2(property));
var isFaint = ({ property, value }) => property === "opacity" && parseFloat(value) < (value.endsWith("%") ? 100 : 1);
function rootSize(declarations) {
  const sizes = declarations.flatMap(({ property, value, selectors, context }) => {
    if (property !== "font-size" || context.length || !selectors.some((selector) => /^(?::root|html)$/.test(selector.trim())))
      return [];
    const [, amount, unit2] = value.match(/^([\d.]+)(px|%)$/) ?? [];
    return amount ? [unit2 === "%" ? parseFloat(amount) / 100 * 16 : parseFloat(amount)] : [];
  });
  return new Set(sizes).size === 1 ? sizes[0] : void 0;
}
var tidy = (value) => value.replace(/\s+/g, " ").trim().toLowerCase();
function colorsIn(value, look) {
  return [...value.matchAll(/var\(\s*(--[\w-]+)|(#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch|oklab)a?\([^()]*\))/gi)].map(([, name, written]) => name ? look(name) : written).filter(isThemeableColor);
}
function checkStyles(styles, layers, config, project) {
  const base = config.themes[0].name;
  const themes = config.themes.map((theme) => theme.name);
  const resolver = new ThemeResolver(layers, base);
  const names = new Set([...layers.values()].flatMap((layer) => [...layer.keys()]));
  const rem = config.rem ?? rootSize([...styles.alongside, ...styles.declarations]);
  const scales = new Scales(names, resolver, base, config.scales, rem);
  const allow = config.allow ?? [];
  const valuesOf = (name) => Object.fromEntries(themes.map((theme) => [theme, resolver.resolve(name, theme).value]));
  const moves = (name) => new Set(Object.values(valuesOf(name))).size > 1;
  const isSetAgain = (name) => themes.slice(1).some((theme) => {
    const own2 = layers.get(theme)?.get(name);
    return own2 && own2 !== layers.get(base)?.get(name);
  });
  const hues = findHues(names);
  const isOwnPalette = (name) => name.startsWith("--") && isPaletteColor(name, ownHues);
  const ownHues = findHues([...names, ...styles.declared]);
  const isPrimitive = (name) => isPaletteColor(name, hues, config.palette) && !isSetAgain(name) && !!resolver.declaration(name, base) && !resolver.declaration(name, base).value.includes("var(");
  const byColor = /* @__PURE__ */ new Map();
  for (const name of names) {
    const value = resolver.resolve(name, base).value;
    if (!isThemeableColor(value))
      continue;
    const key2 = colorKey(value);
    byColor.set(key2, [...byColor.get(key2) ?? [], name]);
  }
  const rank = (name, role) => suits(name, role) * 2 + Number(moves(name)) * 2 + Number(name.includes("semantic"));
  const colored = (color) => byColor.get(colorKey(color)) ?? [];
  const tokensFor = (color, role) => colored(color).filter((name) => suits(name, role) >= 0).sort((a, b) => rank(b, role) - rank(a, role));
  const themedFor = (color, role) => tokensFor(color, role).filter(moves);
  const misfit = (color, role) => {
    const name = colored(color).filter(moves).sort((a, b) => rank(b) - rank(a))[0];
    if (!name)
      return "";
    const own2 = roleOfToken(name);
    const state = stateOfToken(name);
    const why = own2 && role && own2 !== role ? `a ${own2} token` : state ? `for the ${state} state` : "";
    return why && ` ${name} has the same value today, but it's ${why}.`;
  };
  const { isThemed, isElsewhere, isThemeSelector, placeOf } = themesIn(config);
  const said = /* @__PURE__ */ new Map();
  const whereOf = ({ file, within, context }) => [file, ...context, ...within.map(normalize)].join(" | ");
  for (const declaration of styles.declarations) {
    if (!/^(?:color|background(?:-color)?|color-scheme)$/.test(declaration.property))
      continue;
    const key2 = whereOf(declaration);
    said.set(key2, [...said.get(key2) ?? [], { property: declaration.property, value: declaration.value }]);
  }
  const apart = /* @__PURE__ */ new Set();
  for (const file of new Set(styles.declarations.map((declaration) => declaration.file))) {
    const inFile = styles.declarations.filter((declaration) => declaration.file === file);
    if (inFile.some(({ value }) => [...value.matchAll(/var\(\s*(--[\w-]+)/g)].some((match) => names.has(match[1]))))
      continue;
    if (new Set(inFile.flatMap(({ value }) => value.match(/#[\da-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\([^)]*\)/gi) ?? [])).size >= 5)
      apart.add(file);
  }
  const forTheme = [...styles.declarations, ...styles.alongside].filter(isThemed);
  const handled = /* @__PURE__ */ new Set([
    ...forTheme.map(placeOf),
    // A custom property is one thing wherever it's set.
    ...forTheme.flatMap(({ property }) => property.startsWith("--") ? [property] : [])
  ]);
  const isHandled = (declaration) => handled.has(placeOf(declaration)) || handled.has(declaration.property);
  const isPlainText = (color) => colorKey(color) === (isDark(config.themes[0]) ? "255 255 255" : "0 0 0");
  const contrasts = (declaration) => {
    const own2 = /^background(?:-color)?$/;
    const other = declaration.property === "color" ? own2 : own2.test(declaration.property) ? /^color$/ : void 0;
    const partner = other && [...said.get(whereOf(declaration)) ?? [], ...declaration.siblings].filter(({ property }) => other.test(property)).at(-1);
    if (!partner)
      return void 0;
    if (isHandled({ ...declaration, property: partner.property }))
      return void 0;
    const ratios = themes.map((theme) => {
      const dark = isDark(config.themes.find(({ name }) => name === theme));
      const [a, b] = [declaration.value, partner.value].map((value) => luminance(resolver.resolveValue(pickScheme(value, dark), theme).value));
      return { theme, ratio: a === void 0 || b === void 0 ? NaN : contrast(a, b) };
    });
    if (ratios.some(({ ratio }) => Number.isNaN(ratio)))
      return void 0;
    const back = luminance(resolver.resolveValue(declaration.property === "color" ? partner.value : declaration.value, base).value);
    const isPageLike = isDark(config.themes[0]) ? back <= DEEP : back >= PALE;
    const isStatic = new Set(themes.map((theme) => resolver.resolveValue(partner.value, theme).value)).size === 1;
    const stays = isStatic && !isPageLike;
    const [lost] = [...ratios].sort((x, y) => x.ratio - y.ratio);
    const best = Math.max(...ratios.map(({ ratio }) => ratio));
    const isLost = lost.theme !== base && lost.ratio < READABLE && best >= LEGIBLE;
    const isOnOwn = declaration.property === "color" && config.themes.every((theme) => {
      const light = luminance(resolver.resolveValue(pickScheme(partner.value, isDark(theme)), theme.name).value);
      return light !== void 0 && (isDark(theme) ? light > DEEP : light < PALE);
    });
    return { partner, stays, isOnOwn, lost: isLost ? lost : void 0 };
  };
  const usedIn = /* @__PURE__ */ new Map();
  const countIn = /* @__PURE__ */ new Map();
  const changed = /* @__PURE__ */ new Map();
  const familyOf = (property) => property.match(/^(?:border|background|outline)/)?.[0] ?? property;
  for (const declaration of styles.declarations) {
    const { file, property, value } = declaration;
    if (!usedIn.has(file))
      usedIn.set(file, /* @__PURE__ */ new Set());
    for (const match of value.matchAll(/var\(\s*(--[\w-]+)/g))
      usedIn.get(file).add(match[1]);
    countIn.set(file, (countIn.get(file) ?? 0) + 1);
    if (isThemed(declaration) || !COLOR_PROPERTY.test(property) || !handled.has(placeOf(declaration)))
      continue;
    for (const color of colorsIn(value, (name) => resolver.resolve(name, base).value)) {
      const key2 = `${familyOf(property)} ${colorKey(color)}`;
      changed.set(key2, (changed.get(key2) ?? /* @__PURE__ */ new Set()).add(placeOf(declaration)));
    }
  }
  const glares = (property, color) => themes.length > 1 && !isDark(config.themes[0]) && config.themes.some((theme) => isDark(theme)) && /^(?:border|outline|column-rule)/.test(property) && isNeutral(color) && !PLAIN.has(colorKey(color)) && (alphaOf(color) ?? 1) === 1 && (luminance(color) ?? 0) > PALE;
  const GLARE = " It stays this pale when the page turns dark, so it shows as a bright line there.";
  const evidence = (declaration, color, role) => {
    const { property, file } = declaration;
    const same = tokensFor(color, role).filter((name) => !isPrimitive(name));
    if (!isNeutral(color) && !PURE.test(color) && same.length)
      return "";
    if (themes.length < 2)
      return "";
    const isPlain = PLAIN.has(colorKey(color)) || (countIn.get(file) ?? 0) > BUNDLE;
    const beside = !isPlain && same.find((name) => role && roleOfToken(name) === role && moves(name) && usedIn.get(file)?.has(name));
    if (beside)
      return ` ${beside} has this color and follows the theme, and is used in this file.`;
    const others = [...changed.get(`${familyOf(property)} ${colorKey(color)}`) ?? []].filter((place) => place !== placeOf(declaration));
    if (!isPlain && others.length >= 2)
      return ` ${others.length} other places change this same color for a theme.`;
    if (glares(property, color))
      return GLARE;
    const light = luminance(color);
    if (!isDark(config.themes[0]) && /^(?:color|outline(?:-color)?)$/.test(property) && light !== void 0 && light > 0.03 && light < 0.08 && !isNeutral(color)) {
      return ` It is ${contrast(light, DARK_PAGE2).toFixed(1)}:1 on a dark page.`;
    }
    return "";
  };
  const tokenPrefix = commonPrefix([...names]);
  const systemWords = prefixesOf(names);
  const unseen = [...styles.readPrefixes].filter((prefix) => ![...names].some((name) => name.startsWith(prefix)));
  const prefixes = [...styles.prefixes, ...unseen];
  const known = (name) => names.has(name) || styles.declared.has(name) || prefixes.some((prefix) => name.startsWith(prefix));
  const namespaceOf = (name) => name.match(/^--_?[a-z\d]+/i)?.[0] ?? name;
  const unset = /* @__PURE__ */ new Map();
  for (const name of styles.optional) {
    if (!known(name))
      unset.set(namespaceOf(name), (unset.get(namespaceOf(name)) ?? 0) + 1);
  }
  const own = /* @__PURE__ */ new Map();
  for (const name of [...names, ...styles.declared])
    own.set(namespaceOf(name), (own.get(namespaceOf(name)) ?? 0) + 1);
  const isSettings = (name) => (unset.get(namespaceOf(name)) ?? 0) > (own.get(namespaceOf(name)) ?? 0);
  const outside = new Set([...styles.declarations, ...styles.alongside].filter((each) => !isThemed(each) && each.property.startsWith("--") && !ROOT.test(each.selectors[0] ?? "")).map(({ property }) => property));
  const missing = new Set(styles.declarations.flatMap(({ value }) => [...value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map((match) => match[1]).filter((name) => !known(name) && !styles.packaged?.has(name))));
  const aliasesFrom = (name) => {
    const chain = [name];
    for (; ; ) {
      const next = resolver.declaration(chain.at(-1), base)?.value.match(/^var\(\s*(--[\w-]+)/)?.[1];
      if (!next || chain.includes(next))
        return chain;
      chain.push(next);
    }
  };
  const habits = new Map(SCALES.map((scale) => [scale, { tokens: 0, written: 0 }]));
  const add = (scale, how) => void habits.get(scale)[how]++;
  const isUsual = ({ tokens, written }, times2 = 1) => tokens + written < ENOUGH || tokens >= written * (tokens + written < PLENTY ? 1 : times2);
  const habitsIn = /* @__PURE__ */ new Map();
  const addIn = (file, scale, how) => {
    const key2 = `${file} ${scale}`;
    if (!habitsIn.has(key2))
      habitsIn.set(key2, { ...NONE, own: 0 });
    habitsIn.get(key2)[how]++;
  };
  const keepsOwnScale = (file, scale) => {
    const { tokens, written, own: own2 } = habitsIn.get(`${file} ${scale}`) ?? { ...NONE, own: 0 };
    return own2 >= ENOUGH && own2 >= OWN2 * (tokens + written - own2);
  };
  const systemPrefix = tokenPrefix.length > 3 ? tokenPrefix : void 0;
  const isOffSystem = (file, scale) => {
    const mentions = styles.mentions?.get(file) ?? project?.mentions?.get(file);
    if (!mentions || mentions.steps > 0)
      return false;
    if ([...mentions.reads].some((name) => names.has(name) || systemPrefix && name.startsWith(systemPrefix)))
      return false;
    return (habitsIn.get(`${file} ${scale}`)?.own ?? 0) >= 1;
  };
  const sizing = { steps: 0, numbers: 0 };
  for (const { steps, numbers } of (project ?? styles).mentions?.values() ?? []) {
    sizing.steps += steps;
    sizing.numbers += numbers;
  }
  const sizesByNumber = sizing.steps > 0 && sizing.numbers >= sizing.steps;
  const fromPackage = (name) => {
    const declared = [...layers.values()].flatMap((layer) => layer.get(name) ?? []);
    return declared.length > 0 && declared.every(({ file }) => /[\\/]node_modules[\\/]/.test(file));
  };
  const isStylesheet2 = (file) => /\.(?:css|scss|sass|less|pcss|styl)$/i.test(file);
  const used = /* @__PURE__ */ new Map();
  for (const { uses } of (project ?? styles).mentions?.values() ?? []) {
    for (const [key2, times2] of uses ?? [])
      used.set(key2, (used.get(key2) ?? 0) + times2);
  }
  const usesOf = (name, scale) => {
    const [, step] = name.match(/-([a-z\d]+)$/i) ?? [];
    return (used.get(name) ?? 0) + (step ? used.get(`${scale} ${step}`) ?? 0 : 0);
  };
  const writtenAs = /* @__PURE__ */ new Map();
  const STEPPED = /* @__PURE__ */ new Set(["space", "radius", "fontSize"]);
  const times = (count2) => count2 === 1 ? "once" : `${count2} times`;
  for (const { property, value, disabled, file, context } of (project ?? styles).declarations) {
    const on = scalesOf(property).filter((scale) => scales.isScale(scale));
    if (on.length === 0 || disabled || context.some((rule2) => /^font-face/.test(rule2)))
      continue;
    (0, import_postcss_value_parser2.default)(value).walk((node) => {
      if (node.type === "function" && node.value === "var") {
        const name = node.nodes.find((part) => part.type === "word")?.value ?? "";
        const scale2 = on.find((candidate) => aliasesFrom(name).some((step) => scales.of(step).includes(candidate)));
        const used2 = scale2 ?? (names.has(name) ? on[0] : void 0);
        if (used2) {
          add(used2, "tokens");
          addIn(file, used2, "tokens");
        }
        return false;
      }
      if (node.type !== "word" || node.value.startsWith("-"))
        return void 0;
      const size = measure(node.value, rem);
      const scale = on.find((candidate) => size?.kind === KIND[candidate] && size && !isTrivial(candidate, size.amount));
      if (scale)
        addIn(file, scale, "written");
      const matched = scale ? scales.matching(scale, node.value) : [];
      for (const { name } of matched)
        writtenAs.set(name, (writtenAs.get(name) ?? 0) + 1);
      if (scale && matched.length)
        add(scale, "written");
      else if (scale)
        addIn(file, scale, "own");
      return void 0;
    });
  }
  const findings = [];
  const stats = { checked: 0, errors: 0, warnings: 0, allowed: 0 };
  const checkOne = (declaration) => {
    const { property, value, file, line, endLine, context } = declaration;
    const path = (0, import_node_path6.relative)(config.root ?? process.cwd(), file).split(import_node_path6.sep).join("/");
    const parsed = (0, import_postcss_value_parser2.default)(value);
    let checked = false;
    let worst;
    const reported = /* @__PURE__ */ new Set();
    const isForIcons = /icon|svg|glyph/i.test(declaration.within.join());
    const report = (rule2, severity, written, message, extra = {}, name) => {
      checked = true;
      if (reported.has(`${rule2} ${written}`))
        return;
      reported.add(`${rule2} ${written}`);
      if (isAllowed(allow, { rule: rule2, file: path, value: written, name })) {
        worst ??= "allowed";
        return;
      }
      if (worst !== "error")
        worst = severity;
      findings.push({
        rule: rule2,
        severity,
        property,
        value: written,
        message,
        file,
        line,
        endLine,
        token: name,
        cause: `${rule2} ${written}`,
        values: {},
        chain: [],
        suggestions: [],
        pairedWith: [],
        restated: [],
        ...extra
      });
    };
    const references = [];
    const collect = (nodes, switches, whole) => {
      for (const node of nodes) {
        if (node.type !== "function")
          continue;
        if (node.value.toLowerCase() !== "var") {
          collect(node.nodes, switches || node.value.toLowerCase() === "light-dark", false);
          continue;
        }
        const name = node.nodes.find((part) => part.type === "word")?.value;
        const comma = node.nodes.findIndex((part) => part.type === "div");
        if (name)
          references.push({ name, hasFallback: comma !== -1, switches, whole });
        if (comma !== -1 && !(name && names.has(name)))
          collect(node.nodes.slice(comma + 1), switches, whole);
      }
    };
    collect(parsed.nodes, false, true);
    for (const { name, hasFallback, whole } of references) {
      const only = names.has(name) && !resolver.declaration(name, base) ? themes.filter((theme) => layers.get(theme).has(name)) : [];
      if (only.length && !hasFallback && !isThemed(declaration) && !isElsewhere(declaration) && !outside.has(name) && !/print/i.test(file.split(/[\\/]/).at(-1))) {
        report(
          UNKNOWN_TOKEN,
          // Text with no color takes the one around it, which may be what's meant.
          property === "color" ? "warning" : "error",
          `var(${name})`,
          `${name} is only set in ${either2(only)}, so in ${base} ${property} gets no value from it.`,
          {},
          name
        );
      } else if (known(name)) {
        checked = true;
      } else if (!hasFallback) {
        const near = closest(name, names, tokenPrefix);
        if (styles.packaged?.has(name) && !near) {
          checked = true;
          continue;
        }
        const handsOn = property.startsWith("--") && parsed.nodes.length === 1 && whole;
        if (handsOn && !near) {
          if (!(tokenPrefix && name.startsWith(tokenPrefix)))
            continue;
          if (styles.optional.has(property))
            continue;
        }
        const isSystems = !!tokenPrefix && name.startsWith(tokenPrefix) && styles.scripts && !handsOn && !styles.optional.has(name);
        const isNear = !!near && (missing.size <= MANY || !!tokenPrefix && name.startsWith(tokenPrefix) || distance(name, near) <= 2);
        const isSure = !isSettings(name) && (isNear || isSystems);
        report(
          UNKNOWN_TOKEN,
          isSure ? "error" : "warning",
          `var(${name})`,
          `${name} isn't declared anywhere, so ${property} gets no value from it.` + (near ? ` Did you mean ${near}?` : "") + (isSure ? "" : ` If a script or another package sets it, list that under "reads".`),
          // Where much is missing, it's most likely a file.
          { suggestions: near ? [near] : [], ...!isSure && missing.size > MANY && { cause: UNKNOWN_TOKEN } },
          name
        );
      }
    }
    const isDefinition = declaration.onlyCustom && declaration.selectors.length > 0 && declaration.selectors.every((selector) => ROOT.test(selector));
    const setsToken = isDefinition || names.has(property) && (declaration.selectors.some((selector) => ROOT.test(selector) || isThemeSelector(selector)) || declaration.onlyCustom && declaration.sets.filter((name) => names.has(name)).length >= THEME_SIZE);
    const namesTheme = property.startsWith("--") && /-(?:light|dark)(?:-|$)/.test(kebab2(property));
    const follows = isElsewhere(declaration) || isThemed(declaration) || isHandled(declaration);
    const pair = themes.length > 1 && !follows ? contrasts(declaration) : void 0;
    const isUnreadable = pair?.lost ? ` With ${pair.partner.property === "color" ? "the text" : "the background"} ${pair.partner.value}, its contrast in ${pair.lost.theme} is ${pair.lost.ratio.toFixed(2)}:1.` : "";
    if (!setsToken && !namesTheme && !isOwnPalette(property) && !declaration.disabled && !isElsewhere(declaration) && !(follows && property.startsWith("--") && !(names.has(property) && !isThemed(declaration))) && (COLOR_PROPERTY.test(property) || property.startsWith("--"))) {
      const mixes = /color-mix\(/i.test(value);
      const isWheel = /gradient\(/i.test(value) && (value.match(PURE_HUES) ?? []).length >= 4;
      const flagRaw = (written, isFallback = false) => {
        if (isWheel)
          return;
        if (/gradient\([^;]*\btransparent\b/i.test(value) && BLACK_OR_WHITE.test(written))
          return;
        if (!isThemeableColor(written) && !NAMED_COLORS.has(written.toLowerCase()) && !isSystemColor(written, property))
          return;
        const role = roleOfProperty(property);
        const themed = themes.length > 1 ? themedFor(written, role) : tokensFor(written, role);
        const copied = themed.filter((name) => role && roleOfToken(name) === role && !isForAThing(name, systemWords));
        const isExact = copied.length > 0 && !isNeutral(written) && !PURE.test(written);
        if (byColor.size === 0)
          return;
        if (property === "box-shadow" && scales.isScale("shadow") && references.length === 0)
          return;
        const why = isUnreadable || isExact ? "" : evidence(declaration, written, role).trimEnd();
        const isShaded = (alphaOf(written) ?? 1) < 1 || /gradient\(|color-mix\(/i.test(value) || OVERLAY.test(property);
        const isKept = isFallback || property.startsWith("--") || follows || /light-dark\(/i.test(value) || isSystemColor(written, property);
        const isFixed = [property, ...declaration.within].some((name) => FIXED.test(name)) || declaration.within.some((rule2) => COLOR_CLASS.test(rule2) || SYNTAX.test(rule2));
        const isPlain = BLACK_OR_WHITE.test(written);
        if (pair?.isOnOwn && !isUnreadable) {
          const still = tokensFor(written, role).filter((name) => !moves(name)).slice(0, 3);
          report(RAW_COLOR, still.some((name) => !isForAThing(name, systemWords)) && !isPlain && !isShaded && !isKept && !isFixed ? "error" : "warning", written, `${property} has the color ${written} written in, on ${pair.partner.value}, which is a surface of its own in every theme, so it's right that it doesn't follow the theme. ` + (still.length ? `It won't change with the palette, though. ${either2(still)} has the same color and stays the same in every theme.` : `No token that stays the same in every theme has this color.`), { suggestions: still, ...isFixed && { maybe: true } });
          return;
        }
        const pool = isExact ? copied : themed.length ? themed : tokensFor(written, role);
        const fit = pool.filter((name) => !isForAThing(name, systemWords));
        const any = [...fit, ...pool.filter((name) => !fit.includes(name))].slice(0, 3);
        const strays = fit.length > 0 && !isPlain || !!why;
        report(RAW_COLOR, isUnreadable || strays && !isShaded && !isKept && !isFixed ? "error" : "warning", written, `${property} has the color ${written} written in, so it can't follow the theme or a change to the palette.${isUnreadable}${why} ` + (any.length ? `The same color is ${either2(any)}.` : colored(written).length ? `No ${role ? `${role} ` : ""}token that follows the theme has this color.${misfit(written, role)}` : `No token has this color.`), { suggestions: any, ...!isUnreadable && isFixed && { maybe: true } });
      };
      const walk = (nodes, isFallback = false) => {
        for (const node of nodes) {
          if (node.type === "function") {
            if (COLOR_CALL.test(node.value)) {
              const hasReference = import_postcss_value_parser2.default.stringify(node.nodes).includes("var(");
              if (!hasReference)
                flagRaw(import_postcss_value_parser2.default.stringify(node), isFallback);
            } else if (node.value.toLowerCase() === "var") {
              const name = node.nodes.find((part) => part.type === "word")?.value;
              const comma = node.nodes.findIndex((part) => part.type === "div");
              if (name && comma !== -1 && !known(name))
                walk(node.nodes.slice(comma + 1), true);
            } else if (!KEYWORD_PARENT.test(node.value))
              walk(node.nodes, isFallback);
          } else if (node.type === "word") {
            if (node.value.startsWith("#"))
              flagRaw(node.value, isFallback);
            else if (NAMED_COLORS.has(node.value.toLowerCase()) || isSystemColor(node.value, property)) {
              if (!property.startsWith("--") || value === node.value)
                flagRaw(node.value, isFallback);
            }
          }
        }
      };
      walk(parsed.nodes);
      const switched = value.match(/light-dark\((?:[^()]|\([^()]*\))*\)/i)?.[0];
      if (switched && themes.length > 1 && config.themes.some((theme) => isDark(theme)) && config.themes.some((theme) => !isDark(theme))) {
        const role = roleOfProperty(property);
        const picked = config.themes.map((theme) => ({ theme: theme.name, text: tidy(pickScheme(switched, isDark(theme))) }));
        const same = [...names].filter((name) => picked.every(({ theme, text: text2 }) => tidy(resolver.declaration(name, theme)?.value ?? "") === text2)).filter((name) => suits(name, role) >= 0 && name !== property && !stateOfToken(name) && !/-(?:code|placeholder|backdrop|skeleton)(?:-|$)/.test(name)).sort((a, b) => rank(b, role) - rank(a, role)).slice(0, 3);
        if (same.length && new Set(picked.map(({ text: text2 }) => text2)).size > 1) {
          report(RAW_COLOR, "warning", switched, `${property} writes out what ${either2(same)} is in each theme, so it won't change with it. Use the token.`, { suggestions: same });
        }
      }
      if (themes.length > 1 && !follows) {
        const overlays = OVERLAY.test(property) || /gradient\(/.test(value);
        for (const { name, switches } of references) {
          if (switches)
            continue;
          const both = name.match(/^(--.+?)(?:-on)?-(?:light|dark)$/)?.[1];
          if (both && names.has(both) && names.has(name) && moves(both) && !moves(name) && both !== property && !namesTheme) {
            const here = valuesOf(both);
            if (Object.values(here).includes(resolver.resolve(name, base).value)) {
              report(PRIMITIVE_COLOR, "warning", `var(${name})`, `${property} uses ${name}, which is for one theme, in all of them. ${both} is the same color there, and follows the theme.`, { suggestions: [both], values: valuesOf(name), chain: [name], maybe: true }, name);
              continue;
            }
          }
          if (!isPrimitive(name) || moves(name))
            continue;
          const color = resolver.resolve(name, base).value;
          if (!isThemeableColor(color) || overlays && isShade(color))
            continue;
          const hue = kebab2(name).split("-").at(-1);
          if (declaration.within.some((rule2) => new RegExp(`[.-]${hue}(?![a-z])`, "i").test(rule2)))
            continue;
          const role = roleOfProperty(property);
          const why = isUnreadable ? "" : evidence(declaration, color, role);
          const instead = themedFor(color, role).filter((token) => token !== name);
          if (!isUnreadable && instead.length === 0) {
            if (isText(property, role) && colorKey(color) === colorKey("#ffffff"))
              continue;
            if (pair?.stays || !why && (showsOnBoth(color) || isBright(color)))
              continue;
            if ([property, name, ...declaration.within].some((of) => FIXED.test(of)))
              continue;
            if (/color-mix\(|\bfrom\s/i.test(value) || declaration.siblings.some(isFaint))
              continue;
          }
          const themed = instead.slice(0, 3);
          const isGlaring = why === GLARE && !pair?.isOnOwn && !pair?.stays;
          report(PRIMITIVE_COLOR, isUnreadable || isGlaring ? "error" : "warning", `var(${name})`, `${property} uses ${name} directly. It is ${color} in every theme, so this can't follow the theme.${isUnreadable}${why}` + (themed.length ? ` Did you mean ${either2(themed)}?` : misfit(color, role)), { suggestions: themed, values: valuesOf(name), chain: [name], ...!isUnreadable && !isGlaring && !why && themed.length === 0 && { maybe: true } }, name);
        }
      }
    }
    const isFill = /^background(?:-color)?$/.test(property);
    if ((isFill || property === "color") && !declaration.disabled && !isElsewhere(declaration) && parsed.nodes.length === 1 && references.length === 1) {
      const { name } = references[0];
      const own2 = names.has(name) && moves(name) && !stateOfToken(name) ? roleOfToken(name) : void 0;
      const isLine = declaration.siblings.some(({ property: of, value: size }) => /^(?:min-|max-)?(?:height|width|block-size|inline-size)$/.test(of) && (measure(size)?.amount ?? 99) <= 4) || /(?:^|[.\s_-])(?:separator|divider|rule|line|border|track|thumb|caret|arrow|indicator|bar|dot|knob|handle)(?![a-z])/i.test(declaration.within.join(" "));
      const other = declaration.siblings.find(({ property: of }) => isFill ? of === "color" : /^background(?:-color)?$/.test(of))?.value.match(/var\(\s*(--[\w-]+)/)?.[1];
      const isInverted = !!other && roleOfToken(other) === (isFill ? "background" : "text");
      const wanted = isFill ? "background" : "text";
      const value2 = own2 && own2 !== wanted ? JSON.stringify(valuesOf(name)) : "";
      const base0 = own2 && own2 !== wanted ? resolver.resolve(name, base).value : "";
      const same = base0 ? tokensFor(base0, wanted).filter((token) => token !== name && roleOfToken(token) === wanted && moves(token)).sort((a, b) => Number(JSON.stringify(valuesOf(b)) === value2) - Number(JSON.stringify(valuesOf(a)) === value2)).slice(0, 3) : [];
      if (same.length && !isLine && !isInverted) {
        report(WRONG_ROLE, "warning", `var(${name})`, `${property} uses ${name}, which is a ${own2} token. It's the right color today, until ${own2 === "text" ? "text" : `${own2}s`} change. Did you mean ${either2(same)}?`, { suggestions: same, values: valuesOf(name), chain: [name] }, name);
      }
    }
    let ownSize;
    const ownScales = setsToken || names.has(property) ? [] : scalesOfOwn(property);
    const onto = [...scalesOf(property), ...property.startsWith("--") ? ownScales : []];
    const expected = onto.filter((scale) => scales.isScale(scale));
    const isOnScale = onto.length > 0 && references.some(({ name, whole }) => whole && aliasesFrom(name).some((step) => scales.of(step).length));
    if ((expected.length || isOnScale) && !declaration.disabled && !context.some((rule2) => /prefers-reduced-motion/.test(rule2))) {
      for (const { name, whole } of references) {
        if (!whole)
          continue;
        const chain = aliasesFrom(name);
        const on = unique(chain.flatMap((step) => scales.of(step)));
        if (on.length === 0)
          continue;
        checked = true;
        if (on.some((scale) => onto.includes(scale)))
          continue;
        if (property.startsWith("--") && expected.flatMap((scale) => scales.matching(scale, resolver.resolve(name, base).value)).length === 0)
          continue;
        if (property === "box-shadow")
          continue;
        const { value: resolved2 } = resolver.resolve(name, base);
        const same = expected.flatMap((scale) => scales.matching(scale, resolved2).map((token) => token.name));
        report(
          WRONG_SCALE,
          // With no token of the right kind to use, it may be the size of the other thing that's meant.
          same.length ? "error" : "warning",
          `var(${name})`,
          `${property} uses ${name}, which is a ${either2(on.map((scale) => SCALE_LABEL[scale]))} token` + (chain.length > 1 ? ` (${chain.join(" → ")})` : "") + `. The value may look right today, but changing that scale would change this too. ` + (same.length ? `The ${SCALE_LABEL[expected[0]]} token with the same value is ${either2(same)}.` : expected.length ? `Use a ${either2(expected.map((scale) => SCALE_LABEL[scale]))} token.` : `There are no ${either2(onto.map((scale) => SCALE_LABEL[scale]))} tokens to use.`),
          { suggestions: same, chain, ...expected.length === 0 && { maybe: true } },
          name
        );
      }
      ownSize = parsed.nodes.find((node) => {
        if (node.type !== "word" || node.value.startsWith("-"))
          return false;
        const size = measure(node.value, rem);
        const scale = expected.find((each) => size && KIND[each] === "length" && size.kind === "length");
        return !!scale && !isTrivial(scale, size.amount) && scales.matching(scale, node.value).length === 0;
      })?.value;
      for (const node of parsed.nodes) {
        checkLiteral(node, expected);
        if (node.type !== "function")
          continue;
        if (node.value.toLowerCase() === "var") {
          const name = node.nodes.find((part) => part.type === "word")?.value;
          const comma = node.nodes.findIndex((part) => part.type === "div");
          if (name && comma !== -1 && !known(name))
            for (const part of node.nodes.slice(comma + 1))
              checkLiteral(part, expected, true);
        } else if (/^(?:clamp|min|max)$/i.test(node.value) && (property === "font-size" || import_postcss_value_parser2.default.stringify(node.nodes).includes("var("))) {
          for (const part of node.nodes)
            checkLiteral(part, expected, true);
        }
      }
      if (expected.includes("shadow") && references.length === 0 && value !== "none") {
        const same = scales.matching("shadow", value).map((token) => token.name);
        if (same.length) {
          report(OFF_SCALE, "error", value, `${property} writes out the value of ${either2(same)}. Use the token.`, { suggestions: same });
        } else if (!follows && !/^(?:inherit|initial|unset|revert|revert-layer)$/.test(value)) {
          report(OFF_SCALE, "warning", value, `${property} is written by hand, and none of the shadow tokens is the same.`);
        }
      }
    }
    function checkLiteral(node, on, isInside = false) {
      if (node.type !== "word" && !(node.type === "function" && node.value === "cubic-bezier"))
        return;
      const written = import_postcss_value_parser2.default.stringify(node);
      if (on.includes("easing") && node.type === "word" && EASING_WORD.test(written)) {
        report(OFF_SCALE, "warning", written, `${property} uses ${written}, the browser's own curve. The easing tokens are ${either2(scales.on("easing").slice(0, 3).map(({ name }) => name))}.`);
        return;
      }
      const amount = property === "font-weight" && /^bold$/i.test(written) ? "700" : written;
      const size = measure(amount, rem);
      const fits = on.filter((scale) => scale === "easing" ? node.type === "function" : size && size.kind === KIND[scale]);
      const [first] = fits;
      if (property === "font-size" && declaration.selectors.some((selector) => /^(?::root|html)$/.test(selector.trim())))
        return;
      if (first === "iconSize" && property === "font-size" && !isForIcons)
        return;
      if (!first || size && isTrivial(first, size.amount))
        return;
      checked = true;
      if (first === "duration" && property.startsWith("animation") && /\binfinite\b/.test(value))
        return;
      if (written.startsWith("-"))
        return;
      const labels = either2(fits.map((scale) => SCALE_LABEL[scale]));
      const forThis = (name) => {
        const [heading] = kebab2(name).match(/(?<=-)h[1-6]$/) ?? [];
        return !heading || declaration.within.some((rule2) => new RegExp(`\\b${heading}\\b`).test(rule2));
      };
      const same = fits.flatMap((scale) => scales.matching(scale, amount).map((token) => token.name)).filter(forThis);
      if (same.length) {
        const pick = new Set(same.flatMap((name) => scales.of(name))).size > 1 ? ", whichever this is" : "";
        const habit = habits.get(first);
        const isHabit = isUsual(habit, MOSTLY) && isUsual(habitsIn.get(`${file} ${first}`) ?? NONE);
        if (first === "fontSize" && !same.some((name) => scales.of(name).includes("fontSize")) && !isForIcons)
          return;
        const isPaired = !isInside && !!ownSize && ownSize !== written;
        const isWeight = first === "fontWeight";
        const isLineHeight = first === "lineHeight" && same.every(fromPackage);
        const isOtherJob = first === "zIndex" || property.startsWith("scroll-");
        const isOwnScale = keepsOwnScale(file, first);
        const isOffSystemFile = !isOwnScale && isOffSystem(file, first);
        const isByNumber = !isOwnScale && !isOffSystemFile && sizesByNumber && isStylesheet2(file);
        const isUnused = habit.tokens === 0 && habit.written >= PLENTY;
        const usedTimes = same.reduce((sum, name) => sum + usesOf(name, first), 0);
        const writtenTimes = Math.max(1, ...same.map((name) => writtenAs.get(name) ?? 0));
        const isRare = STEPPED.has(first) && same.every(fromPackage) && usedTimes < writtenTimes;
        const isScrollbar = [...declaration.selectors, ...declaration.within].some((rule2) => /::-webkit-scrollbar/.test(rule2));
        const round = first === "radius" && size ? [...declaration.siblings, ...declaration.inline ?? []].find(({ property: of, value: across }) => {
          const length = /^(?:min-)?(?:width|height|block-size|inline-size)$/.test(of) ? measure(across, rem) : void 0;
          return length?.kind === "length" && length.amount > 0 && size.amount * 2 >= length.amount;
        }) : void 0;
        const isPlain = !isPaired && !isOwnScale && !isOffSystemFile && !isByNumber && !isUnused;
        report(OFF_SCALE, isInside || isPaired || isWeight || isLineHeight || isOtherJob || isOwnScale || isOffSystemFile || isByNumber || isUnused || isRare || isScrollbar || round || property.startsWith("--") ? "warning" : "error", written, `${property} has ${written} written in, which is the value of ${either2(same)}. It won't move when the token does. Use ${either2(same)}${pick}.` + (isPaired ? ` It's beside ${ownSize}, which no token has, so the two may have been chosen together.` : "") + (isLineHeight && !isPaired && !isOwnScale && !isOffSystemFile && !isByNumber ? " A line height goes with the text it sets, so this may match a token meant for another size by chance." : "") + (isOwnScale && !isPaired ? ` Most ${SCALE_LABEL[first]} values in this file are sizes no token has, so it may be on a scale of its own and match by chance.` : "") + (isOffSystemFile && !isPaired ? ` Nothing in this file uses the system's tokens, and it has ${SCALE_LABEL[first]} values no token has, so it may size things its own way and match by chance.` : "") + (isByNumber && !isPaired ? ` This project gives its components sizes by number (${sizing.numbers} times) at least as often as by a step of the scale (${sizing.steps}), so it may not have settled on the scale, and this may match by chance.` : "") + (isScrollbar && isPlain ? ` A scrollbar's parts are the browser's, and no scale is meant for them, so this may match by chance.` : "") + (round && !isScrollbar && isPlain ? ` It's half of the ${round.property} beside it (${round.value}) or more, so it rounds the whole end and isn't a step of the scale.` : "") + (isRare && !isScrollbar && !round && isPlain ? usedTimes === 0 ? ` Nothing in the project uses ${either2(same)}, and it writes this value ${times(writtenTimes)}, so it may not have taken this step up, and this may match by chance.` : ` The project uses ${either2(same)} ${times(usedTimes)} and writes this value ${times(writtenTimes)}, so it may not have taken this step up, and this may match by chance.` : "") + (isHabit ? "" : isUnused ? ` All ${habit.written} ${SCALE_LABEL[first]} values here are written in, and none is a token, so the project may not use this scale at all: it's one decision to make rather than a slip.` : ` ${habit.written} of ${habit.written + habit.tokens} ${SCALE_LABEL[first]} values here are written in like this, so it's one decision to make rather than a slip.`), { suggestions: same, ...!isHabit && { cause: `${OFF_SCALE} ${first}` } });
        return;
      }
      const near = first === "zIndex" ? void 0 : scales.almost(first, amount);
      if (!near || !forThis(near.name)) {
        if (first === "easing")
          return;
        const nearest = scales.nearest(first, amount);
        report(OFF_SCALE, "warning", written, `${property} is ${written}, which isn't on the ${labels} scale.` + (nearest && forThis(nearest.name) ? ` The nearest is ${nearest.name} (${nearest.value}).` : ""), { suggestions: nearest && forThis(nearest.name) ? [nearest.name] : [], cause: `${OFF_SCALE} own ${first}` });
        return;
      }
      report(OFF_SCALE, "warning", written, `${property} is ${written}, which is nearly ${near.name} (${near.value}) and isn't on the ${labels} scale.`, { suggestions: [near.name] });
    }
    if (!checked)
      return;
    stats.checked++;
    if (worst === "error")
      stats.errors++;
    else if (worst === "warning")
      stats.warnings++;
    else if (worst === "allowed")
      stats.allowed++;
  };
  styles.declarations.filter(({ context }) => !context.some((rule2) => /^(?:font-face|counter-style|property|page)\b/.test(rule2))).forEach(checkOne);
  return { findings, stats };
}
function closest(name, names, prefix) {
  const words2 = name.slice(2).split("-");
  const longer = [...names].filter((candidate) => {
    const theirs = candidate.slice(2).split("-");
    if (theirs.at(-1) !== words2.at(-1) && !candidate.startsWith(`${prefix || "--"}${name.slice(2)}`))
      return false;
    if (candidate.startsWith(`${name}-`))
      return false;
    let next = 0;
    for (const word of theirs)
      if (word === words2[next])
        next++;
    return next === words2.length;
  });
  if (words2.length > 1 && longer.length)
    return longer.sort((a, b) => a.length - b.length)[0];
  const limit = Math.max(2, Math.floor(name.length / 6));
  let best;
  let bestDistance = limit + 1;
  for (const candidate of names) {
    if (Math.abs(candidate.length - name.length) >= bestDistance)
      continue;
    const found = distance(name, candidate);
    if (found < bestDistance)
      [best, bestDistance] = [candidate, found];
  }
  return best;
}
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    }
    row = next;
  }
  return row[b.length];
}

// packages/core/dist/rules/contrast.js
var import_node_path7 = require("node:path");
var THEME_CONTRAST = "theme-contrast";
var READABLE2 = 3;
var LEGIBLE2 = 4.5;
var STATE2 = /::?[\w-]+(?:\([^()]*\))?$|\[[^\]]*\]$|\.[\w-]+$/;
var EXEMPT = /disabled|placeholder|::(?!part|slotted)|:not\(/i;
var COLOR_CLASS2 = /\.(?:has-)?(?:text|color|is|bg|fg|tone)-[\w-]+$/i;
function split(selector) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let at2 = 0; at2 <= selector.length; at2++) {
    const char = selector[at2];
    if (char === "(" || char === "[")
      depth++;
    else if (char === ")" || char === "]")
      depth--;
    else if (at2 === selector.length || char === "," && depth === 0) {
      parts.push(selector.slice(start, at2).trim());
      start = at2 + 1;
    }
  }
  return parts.filter(Boolean);
}
function fullSelectors(within) {
  return within.reduce((outer, rule2) => {
    const own = split(rule2);
    if (outer.length === 0)
      return own;
    return outer.flatMap((parent) => own.map((child) => child.includes("&") ? child.replaceAll("&", parent) : `${parent} ${child}`));
  }, []);
}
function checkThemeContrast(styles, layers, config) {
  if (config.themes.length < 2)
    return [];
  const base = config.themes[0].name;
  const themes = config.themes.map(({ name }) => name);
  const resolver = new ThemeResolver(layers, base);
  const tokens = new Set([...layers.values()].flatMap((layer) => [...layer.keys()]));
  const { isElsewhere, isThemeSelector, themesOf, bareSelector } = themesIn(config);
  const isThemeRoot = (within) => fullSelectors(within).every((selector) => ROOT.test(selector) || isThemeSelector(selector) || ROOT.test(bareSelector(selector) || ":root"));
  const locals = /* @__PURE__ */ new Map();
  const ambiguous = /* @__PURE__ */ new Set();
  const places = /* @__PURE__ */ new Map();
  for (const declaration of [...styles.alongside, ...styles.declarations]) {
    const { property, value, file, within, context } = declaration;
    if (!property.startsWith("--"))
      continue;
    if (tokens.has(property)) {
      if (within.length && !isThemeRoot(within))
        ambiguous.add(property);
      continue;
    }
    const place = [file, ...within.map(bareSelector).filter(Boolean)].join(" | ");
    const where = themesOf(declaration);
    if (!where || isElsewhere(declaration) || context.some((rule2) => /^(?:media|container)/.test(rule2) && !/prefers-color-scheme/.test(rule2))) {
      ambiguous.add(property);
      continue;
    }
    if ((places.get(property) ?? place) !== place)
      ambiguous.add(property);
    places.set(property, place);
    if (!locals.has(property))
      locals.set(property, /* @__PURE__ */ new Map());
    for (const theme of where)
      locals.get(property).set(theme, value);
  }
  let inDoubt = false;
  const fill = (value, theme, depth = 0) => {
    if (depth > 6)
      return void 0;
    let unknown2 = false;
    const filled = value.replace(/var\(\s*(--[\w-]+)\s*(,(?:[^()]|\([^()]*\))*)?\)/g, (whole, name, fallback) => {
      if (tokens.has(name)) {
        if (ambiguous.has(name))
          inDoubt = true;
        return whole;
      }
      const own = !ambiguous.has(name) ? locals.get(name)?.get(theme) ?? locals.get(name)?.get(base) : void 0;
      if (own !== void 0) {
        const inner = fill(own, theme, depth + 1);
        if (inner === void 0)
          unknown2 = true;
        return inner ?? whole;
      }
      if (ambiguous.has(name) || styles.declared.has(name) || !fallback || [...styles.prefixes].some((prefix) => name.startsWith(prefix))) {
        unknown2 = true;
        return whole;
      }
      return fallback.slice(1).trim();
    });
    return unknown2 ? void 0 : filled;
  };
  const lightness = (value, theme) => {
    const filled = fill(value, theme);
    return filled === void 0 ? void 0 : luminance(resolver.resolveValue(filled, theme).value);
  };
  const elements = /* @__PURE__ */ new Map();
  const order = [];
  for (const declaration of styles.declarations) {
    const side = declaration.property === "color" ? "color" : /^background(?:-color)?$/.test(declaration.property) ? "background" : void 0;
    if (!side || declaration.within.length === 0 || isElsewhere(declaration))
      continue;
    if (declaration.context.some((rule2) => !/^(?:layer|supports|mixin|media \(prefers-color-scheme|scope)/.test(rule2)))
      continue;
    const where = themesOf(declaration);
    for (const full of fullSelectors(declaration.within)) {
      const selector = bareSelector(full);
      const key2 = `${declaration.file} | ${selector}`;
      if (!elements.has(key2))
        elements.set(key2, { selector, color: /* @__PURE__ */ new Map(), background: /* @__PURE__ */ new Map() });
      order.push({ element: elements.get(key2), side, declaration, where: where ?? [], rank: where?.length === themes.length ? 0 : 1 });
      if (!where)
        for (const theme of themes)
          order.push({ element: elements.get(key2), side, declaration: { ...declaration, value: "" }, where: [theme], rank: 2 });
    }
  }
  for (const { element, side, declaration, where } of order.sort((a, b) => a.rank - b.rank)) {
    for (const theme of where)
      element[side].set(theme, { value: declaration.value, declaration });
  }
  const lineage = (file, selector) => {
    const found = [];
    for (let at2 = selector; at2; ) {
      const element = elements.get(`${file} | ${at2}`);
      if (element)
        found.push(element);
      const cut = at2.replace(STATE2, "");
      if (cut === at2 || /[\s>+~]$/.test(cut))
        break;
      at2 = cut;
    }
    return found;
  };
  const ALSO = /^(?:color|border|outline|box-shadow|opacity|text-decoration|transform|filter|font-weight|fill|stroke|translate|scale|--)/;
  const hexOf = (value, theme) => {
    const filled = value === void 0 ? void 0 : fill(value, theme);
    const resolved2 = filled === void 0 ? void 0 : resolver.resolveValue(filled, theme).value;
    return resolved2 !== void 0 && luminance(resolved2) !== void 0 ? colorKey(resolved2) : void 0;
  };
  const colored = /* @__PURE__ */ new Map();
  for (const [key2, { selector, color, background }] of elements) {
    if (!color.size && !background.size)
      continue;
    for (const [name] of (selector.split(/[\s>+~]+/).at(-1) ?? "").matchAll(/\.[\w-]+/g)) {
      colored.set(name, (colored.get(name) ?? /* @__PURE__ */ new Set()).add(key2));
    }
  }
  const isSetElsewhere = (key2, element, file) => {
    const own = /* @__PURE__ */ new Set([key2, ...lineage(file, element.selector).map(({ selector }) => `${file} | ${selector}`)]);
    const names = [...(element.selector.split(/[\s>+~]+/).at(-1) ?? "").matchAll(/\.[\w-]+/g)].map(([name]) => name);
    return names.some((name) => [...colored.get(name) ?? []].some((other) => {
      if (own.has(other))
        return false;
      const last = other.split(" | ")[1].split(/[\s>+~]+/).at(-1);
      const states = last.match(/::?[\w-]+|\[[^\]]*\]/g) ?? [];
      const kinds = last.match(/\.[\w-]+/g) ?? [];
      return names.every((each) => last.includes(each)) && kinds.length === names.length && states.every((state) => element.selector.includes(state));
    }));
  };
  const surfaces = [...tokens].filter((name) => {
    if (roleOfToken(name) !== "background" || stateOfToken(name))
      return false;
    const all = config.themes.map((theme) => ({ dark: isDark(theme), light: luminance(resolver.resolve(name, theme.name).value) }));
    return all.every(({ dark, light }) => light !== void 0 && (dark ? light <= 0.05 : light >= 0.85));
  });
  const findings = [];
  const seen = /* @__PURE__ */ new Set();
  const onPages = (element, file, all) => {
    const own = element.color.get(base);
    if (surfaces.length < 2 || !own || all.some(({ background }) => background.size) || seen.has(`${file}:${own.declaration.line}`))
      return;
    if (/-(?:on|invert|inverse|contrast)(?=[-,)\s])|-invert-/.test(own.value) || COLOR_CLASS2.test(element.selector) || file.endsWith(".html"))
      return;
    if (own.declaration.disabled || own.declaration.siblings.some(({ property: property2 }) => /^background/.test(property2)))
      return;
    const inTheme = themes.map((theme) => {
      const text2 = element.color.get(theme);
      const light = text2 && lightness(text2.value, theme);
      const ratios = light === void 0 ? [] : surfaces.map((name) => contrast(light, luminance(resolver.resolve(name, theme).value)));
      return { theme, ratios };
    });
    if (inTheme.some(({ ratios }) => ratios.length === 0))
      return;
    const value = resolver.resolveValue(fill(own.value, base) ?? own.value, base).value;
    const inBase = inTheme[0];
    const lost = inTheme.slice(1).find(({ ratios }) => Math.max(...ratios) < READABLE2);
    const depth = luminance(value) ?? 0;
    if (!lost || Math.min(...inBase.ratios) < LEGIBLE2 || isNeutral(value) || depth < 0.03 || depth > 0.9)
      return;
    seen.add(`${file}:${own.declaration.line}`);
    const { property, line, endLine } = own.declaration;
    findings.push({
      rule: THEME_CONTRAST,
      severity: "warning",
      property,
      value: own.value,
      message: `${element.selector} has ${own.value} text, which is ${Math.min(...inBase.ratios).toFixed(2)}:1 or more on every surface in ${base} and ${Math.max(...lost.ratios).toFixed(2)}:1 at most in ${lost.theme}, where it can't be read unless it's on something else.`,
      file,
      line,
      endLine,
      cause: `${THEME_CONTRAST} ${own.value}`,
      values: {},
      chain: [],
      suggestions: [],
      pairedWith: [],
      restated: []
    });
  };
  for (const [key2, element] of elements) {
    const file = key2.split(" | ")[0];
    if (EXEMPT.test(element.selector))
      continue;
    const all = lineage(file, element.selector);
    if (all.length > 1 && /:hover$|:active$|[.-](?:active|selected|hover|is-[\w-]+)$|\[aria-(?:selected|pressed|current|checked)[^\]]*\]$/.test(element.selector)) {
      const rest = all[1];
      const isSame = (theme) => {
        const [one, two] = [element.background.get(theme), rest.background.get(theme)].map((found) => hexOf(found?.value, theme));
        return one === void 0 || two === void 0 ? void 0 : one === two;
      };
      const same = themes.map((theme) => ({ theme, is: isSame(theme) }));
      const gone = same.filter(({ is }) => is).map(({ theme }) => theme);
      const own2 = element.background.get(gone[0] ?? base)?.declaration;
      const also = own2?.siblings.some(({ property: property2 }) => ALSO.test(property2));
      if (own2 && !also && gone.length && gone.length < themes.length && same.every(({ is }) => is !== void 0) && !own2.disabled && !seen.has(`${file}:${own2.line}`)) {
        seen.add(`${file}:${own2.line}`);
        findings.push({
          rule: THEME_CONTRAST,
          severity: "warning",
          property: own2.property,
          value: own2.value,
          message: `${element.selector} has the background ${rest.selector} already has in ${gone.join(" and ")}, so the state can't be seen there.`,
          file,
          line: own2.line,
          endLine: own2.endLine,
          cause: `${THEME_CONTRAST} ${file}:${own2.line}`,
          values: {},
          chain: [],
          suggestions: [],
          pairedWith: [],
          restated: []
        });
      }
    }
    inDoubt = false;
    const side = (which, theme) => all.map((each) => each[which].get(theme)).find(Boolean);
    const ratios = themes.map((theme) => {
      const [text2, surface] = [side("color", theme), side("background", theme)];
      const [a, b] = [text2 && lightness(text2.value, theme), surface && lightness(surface.value, theme)];
      return { theme, text: text2, surface, ratio: a === void 0 || b === void 0 ? NaN : contrast(a, b) };
    });
    if (ratios.some(({ ratio }) => Number.isNaN(ratio))) {
      onPages(element, file, all);
      continue;
    }
    const lost = [...ratios].sort((a, b) => a.ratio - b.ratio)[0];
    const best = [...ratios].sort((a, b) => b.ratio - a.ratio)[0];
    if (lost.theme === base || lost.ratio >= READABLE2 || best.ratio < LEGIBLE2)
      continue;
    const own = (element.color.get(lost.theme) ?? element.background.get(lost.theme)).declaration;
    const { property, value, line, endLine } = own;
    if (seen.has(`${file}:${line}`))
      continue;
    const path = (0, import_node_path7.relative)(config.root ?? process.cwd(), file).split(import_node_path7.sep).join("/");
    if (own.disabled || isAllowed(config.allow ?? [], { rule: THEME_CONTRAST, file: path, value }))
      continue;
    seen.add(`${file}:${line}`);
    const together = element.color.has(lost.theme) && element.background.has(lost.theme);
    findings.push({
      rule: THEME_CONTRAST,
      severity: together && !inDoubt && !isSetElsewhere(key2, element, file) ? "error" : "warning",
      property,
      value,
      message: `${element.selector} has ${lost.text.value} text on ${lost.surface.value}, which is ${best.ratio.toFixed(2)}:1 in ${best.theme} and ${lost.ratio.toFixed(2)}:1 in ${lost.theme}, where it can't be read.` + (together ? "" : ` One of the two comes from ${all.at(-1).selector}.`),
      file,
      line,
      endLine,
      cause: `${THEME_CONTRAST} ${file}:${line}`,
      values: Object.fromEntries(ratios.map(({ theme, ratio }) => [theme, `${ratio.toFixed(2)}:1`])),
      chain: [],
      suggestions: [],
      pairedWith: [lost.text.value, lost.surface.value],
      restated: []
    });
  }
  return findings;
}

// packages/core/dist/rules/invalid-color.js
var import_node_path8 = require("node:path");
var INVALID_COLOR = "invalid-color";
var COLOR_PROPERTY2 = /^(?:color|background-color|border(?:-\w+)*-color|outline-color|fill|stroke|caret-color|accent-color|text-decoration-color)$/;
function checkInvalidColors(styles, layers, config) {
  const resolver = new ThemeResolver(layers, config.themes[0].name);
  const { isThemed } = themesIn(config);
  const found = [];
  for (const declaration of [...styles.declarations, ...styles.alongside]) {
    const { property, value } = declaration;
    const bare = value.match(/^([\da-f]{6}|[\da-f]{8})$/i)?.[1];
    if (COLOR_PROPERTY2.test(property) && bare && /\d/.test(bare)) {
      found.push({ declaration, written: bare, suggestion: `#${bare}`, message: `${property} is ${bare}, which isn't a color without its #, so the browser ignores it. Write #${bare}.` });
    }
    const quoted = value.match(/^(['"])([a-z]+)\1$/i);
    if (COLOR_PROPERTY2.test(property) && quoted) {
      found.push({ declaration, written: value, suggestion: quoted[2], message: `${property} is ${value}, which is text and not a color, so the browser ignores it. Write ${quoted[2]} without quotes.` });
    }
    const slashed = value.match(/(#[\da-f]{3,8})\s*\/\s*[\d.]+%?(?=\s*[,)]|$)/i);
    if (slashed && (COLOR_PROPERTY2.test(property) || property.startsWith("--"))) {
      found.push({ declaration, written: slashed[0], message: `${property} has ${slashed[0]}, which isn't a color: opacity can't follow a hex with a slash, so the browser ignores it. Write it in rgb(), or add the opacity to the hex.` });
    }
    const inner = value.match(/\b(?:rgb|hsl)a?\(\s*var\(\s*(--[\w-]+)\s*\)/i);
    const color = inner && resolver.declaration(inner[1], config.themes[0].name) && resolver.resolve(inner[1], config.themes[0].name).value;
    const isLocal = inner && styles.declarations.some((each) => each.property === inner[1] && !each.selectors.some((selector) => ROOT.test(selector)));
    if (inner && color && !isLocal && isThemeableColor(color)) {
      found.push({ declaration, written: value, message: `${property} puts ${inner[1]} inside ${inner[0].match(/^\w+/)[0]}(), which takes numbers, and it is ${color}, so the browser ignores it. Use color-mix(), or a token with the channels.` });
    }
    const bar = property === "scrollbar-color" && value.match(/^var\(\s*(--[\w-]*track[\w-]*).*?\)\s+var\(\s*(--[\w-]*thumb[\w-]*)/i);
    if (bar) {
      found.push({ declaration, written: value, message: `scrollbar-color takes the thumb and then the track, and this gives it ${bar[1]} and then ${bar[2]}, so each has the other's color.` });
    }
    if (!COLOR_PROPERTY2.test(property) && !/^(?:background|border|outline|box-shadow)|^--/.test(property))
      continue;
    const call = value.match(/\b(?:rgb|hsl)a?\(\s*([^(),/]+)\)/i);
    const parts = call?.[1].trim().split(/\s+/);
    if (parts?.length === 4 && parts.every((part) => /^[-+.\d]+(?:deg|%|turn|rad)?$/.test(part))) {
      const right = `${call[0].slice(0, call[0].indexOf("(") + 1)}${parts.slice(0, 3).join(" ")} / ${parts[3]})`;
      found.push({ declaration, written: call[0], suggestion: right, message: `${property} has ${call[0]}, which isn't a color: opacity needs a slash before it, so the browser ignores it. Write ${right}.` });
    }
  }
  const schemes = [...styles.declarations, ...styles.alongside].filter(({ property }) => property === "color-scheme");
  const onPage = schemes.filter(({ selectors, context }) => context.length === 0 && selectors.some((selector) => /^(?::root|html|body)$/.test(selector.trim())));
  const isTwo = new Set(config.themes.map(({ name, scheme }) => scheme ?? (/dark/i.test(name) ? "dark" : "light"))).size > 1;
  if (isTwo && onPage.length === 1 && !schemes.some(isThemed) && schemes.length === 1 && /^(?:only )?(?:dark|light)$/.test(onPage[0].value)) {
    const [declaration] = onPage;
    found.push({
      declaration,
      written: declaration.value,
      message: `color-scheme is ${declaration.value} in every theme, so scrollbars, form controls and light-dark() don't follow the others.`
    });
  }
  const seen = /* @__PURE__ */ new Set();
  return found.flatMap(({ declaration, written, message, suggestion }) => {
    const { property, file, line, endLine } = declaration;
    const key2 = `${file}:${line}:${property}`;
    const path = (0, import_node_path8.relative)(config.root ?? process.cwd(), file).split(import_node_path8.sep).join("/");
    if (seen.has(key2) || /[\\/]node_modules[\\/]/.test(file))
      return [];
    seen.add(key2);
    if (isAllowed(config.allow ?? [], { rule: INVALID_COLOR, file: path, value: written }))
      return [];
    return [
      {
        rule: INVALID_COLOR,
        severity: property === "color-scheme" ? "warning" : "error",
        property,
        value: written,
        message,
        file,
        line,
        endLine,
        values: {},
        chain: [],
        suggestions: suggestion ? [suggestion] : [],
        pairedWith: [],
        restated: []
      }
    ];
  });
}

// packages/core/dist/rules/theme-collapse.js
var THEME_COLLAPSE = "theme-collapse";
var BACKGROUND = /^(--.+?)-(?:background|bg|surface)(?:-color)?(?:-(?:rest|(hover|active|pressed|selected|checked|focus)))?$/;
function checkThemeCollapse(layers, config) {
  const [base, ...others] = config.themes;
  const resolver = new ThemeResolver(layers, base.name);
  const allow = config.allow ?? [];
  const backgrounds = [...layers.get(base.name).keys()].flatMap((name) => {
    const { value: written, file } = resolver.declaration(name, base.name);
    if (config.include?.length ? !matchesAny(name, config.include) : !written.includes("var(") || isPackage(file)) {
      return [];
    }
    const match = kebab2(name).match(BACKGROUND);
    if (!match || !isThemeableColor(resolver.resolve(name, base.name).value))
      return [];
    return [{ name, stem: match[1], state: match[2] }];
  });
  const byStem = /* @__PURE__ */ new Map();
  for (const background of backgrounds) {
    byStem.set(background.stem, [...byStem.get(background.stem) ?? [], background]);
  }
  const against = ({ stem, state }) => {
    const plain3 = (of) => byStem.get(of)?.find((candidate) => !candidate.state);
    if (state)
      return plain3(stem);
    for (let cut = stem.lastIndexOf("-"); cut > 2; cut = stem.lastIndexOf("-", cut - 1)) {
      const container = plain3(stem.slice(0, cut));
      if (container)
        return container;
    }
    return void 0;
  };
  return backgrounds.flatMap((background) => {
    const under = against(background);
    if (!under)
      return [];
    const value = (name, theme2) => resolver.resolve(name, theme2).value.toLowerCase();
    if (value(background.name, base.name) === value(under.name, base.name))
      return [];
    const isMeant = (theme2) => resolver.declaration(background.name, theme2).value.includes(`var(${under.name})`);
    const lost = others.filter(({ name }) => value(background.name, name) === value(under.name, name) && !isMeant(name));
    if (lost.length === 0)
      return [];
    if (isAllowed(allow, { rule: THEME_COLLAPSE, name: background.name }))
      return [];
    const declaration = resolver.declaration(background.name, base.name);
    const theme = lost[0].name;
    const shared = value(background.name, theme);
    return [
      {
        rule: THEME_COLLAPSE,
        severity: background.state ? "warning" : "error",
        property: background.name,
        message: `${background.name} and ${under.name} are different in ${base.name} and both ${shared} in ${lost.map(({ name }) => name).join(" and ")}, so ` + (background.state ? `its ${background.state} state can't be seen there. ` : `it can't be seen on it there. `) + `Pick a token that stays apart from ${under.name} in every theme.`,
        file: declaration.file,
        line: declaration.line,
        endLine: declaration.endLine,
        values: Object.fromEntries(config.themes.map(({ name }) => [name, resolver.resolve(background.name, name).value])),
        chain: resolver.resolve(background.name, theme).chain,
        suggestions: [],
        pairedWith: [under.name],
        restated: []
      }
    ];
  });
}

// packages/core/dist/rules/stale-twin.js
var STALE_TWIN = "stale-twin";
var CHANNELS = /^(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})(?:\s*,\s*|\s+)(\d{1,3})$/;
function differs(name, color, written, value, where) {
  const channels = written.match(CHANNELS);
  if (!channels || !isThemeableColor(value) || !/^\d+ \d+ \d+$/.test(colorKey(value)))
    return void 0;
  if (colorKey(`rgb(${channels.slice(1).join(", ")})`) === colorKey(value))
    return void 0;
  const right = colorKey(value).split(" ").join(", ");
  return {
    right,
    message: `${name} is ${written}${where}, and ${color} is ${value} there, which is ${right}. Whatever is made from the channels is another color. Change one of them, or make one from the other.`
  };
}
var twinOf = (name) => name.match(/^(--.+)-(?:rgb|channels)$/)?.[1];
function checkStaleTwins(layers, config, rules = []) {
  const base = config.themes[0].name;
  const resolver = new ThemeResolver(layers, base);
  const findings = [];
  const seen = /* @__PURE__ */ new Set();
  const report = (name, color, { file, line, endLine }, found, values) => {
    if (!found || seen.has(`${file}:${line}`))
      return;
    if (config.include?.length ? !matchesAny(name, config.include) : isPackage(file))
      return;
    if (isAllowed(config.allow ?? [], { rule: STALE_TWIN, name }))
      return;
    seen.add(`${file}:${line}`);
    findings.push({
      rule: STALE_TWIN,
      severity: "error",
      property: name,
      message: found.message,
      file,
      line,
      endLine,
      values,
      chain: [name],
      suggestions: [found.right],
      pairedWith: [color],
      restated: []
    });
  };
  for (const { name: theme } of config.themes) {
    for (const [name, declaration] of layers.get(theme)) {
      const color = twinOf(name);
      if (!color || !resolver.declaration(color, theme))
        continue;
      const found = differs(name, color, resolver.resolve(name, theme).value, resolver.resolve(color, theme).value, ` in ${theme}`);
      const values = Object.fromEntries(config.themes.map((each) => [each.name, resolver.resolve(name, each.name).value]));
      report(name, color, declaration, found, values);
    }
  }
  for (const declaration of rules) {
    const color = twinOf(declaration.property);
    const other = color && declaration.siblings.filter(({ property }) => property === color).at(-1);
    if (color && other)
      report(declaration.property, color, declaration, differs(declaration.property, color, declaration.value, other.value, ""), {});
  }
  return findings;
}

// packages/core/dist/pairs.js
var FOREGROUND = "text-color|text|foreground-color|foreground|fg-color|fg|label|icon|on|(?<!(?:background|bg|border|outline|shadow|ring|text|foreground|fg|icon|label|surface|fill|link)-)color";
var BACKGROUND2 = "background-color|bg-color|background|bg|surface|fill";
var STATE3 = "rest|hover|active|pressed|focus|selected|disabled|loud|normal|quiet";
var ROLE = new RegExp(`^(--(?:.+-)?)(?:(${FOREGROUND})|(${BACKGROUND2}))(?:-(${STATE3}))?$`);
function findPairs(names, configured = []) {
  const all = [...names];
  const backgroundsOf = /* @__PURE__ */ new Map();
  const foregroundsOn = /* @__PURE__ */ new Map();
  const add = (foreground, background) => {
    if (foreground === background)
      return;
    if (!backgroundsOf.has(foreground))
      backgroundsOf.set(foreground, /* @__PURE__ */ new Set());
    if (!foregroundsOn.has(background))
      foregroundsOn.set(background, /* @__PURE__ */ new Set());
    backgroundsOf.get(foreground).add(background);
    foregroundsOn.get(background).add(foreground);
  };
  const declared = new Set(all);
  const backgrounds = new Set(configured.map((pair) => pair.background));
  const explicit = /* @__PURE__ */ new Set();
  for (const pair of configured) {
    if (!declared.has(pair.background))
      continue;
    for (const name of all) {
      if (backgrounds.has(name) || !matches(name, pair.foreground))
        continue;
      explicit.add(name);
      add(name, pair.background);
    }
  }
  const stems = /* @__PURE__ */ new Map();
  for (const name of all) {
    const role = kebab2(name).match(ROLE);
    if (!role)
      continue;
    const [, stem, foreground, , written = ""] = role;
    const state = written === "rest" ? "" : written;
    if (!stems.has(stem))
      stems.set(stem, { foregrounds: [], backgrounds: [] });
    const group = stems.get(stem);
    (foreground ? group.foregrounds : group.backgrounds).push({ name, state });
  }
  const meeting = (entries, state) => {
    const same = entries.filter((entry) => entry.state === state);
    return same.length ? same : entries.filter((entry) => entry.state === "");
  };
  for (const group of stems.values()) {
    for (const foreground of group.foregrounds) {
      if (explicit.has(foreground.name))
        continue;
      for (const background of meeting(group.backgrounds, foreground.state)) {
        add(foreground.name, background.name);
      }
    }
    for (const background of group.backgrounds) {
      for (const foreground of meeting(group.foregrounds, background.state)) {
        if (!explicit.has(foreground.name))
          add(foreground.name, background.name);
      }
    }
  }
  for (const name of all) {
    const stem = name.match(/^(--.+)-(?:fg|foreground|on|contrast|content)$/)?.[1];
    if (stem && declared.has(stem) && !explicit.has(name) && !backgroundsOf.has(name))
      add(name, stem);
  }
  return {
    backgroundsOf: (foreground) => [...backgroundsOf.get(foreground) ?? []],
    foregroundsOn: (background) => [...foregroundsOn.get(background) ?? []]
  };
}

// packages/core/dist/rules/theme-static.js
var THEME_STATIC = "theme-static-color";
var READABLE3 = 3;
var LEGIBLE3 = 4.5;
var roleByEnding = (name) => name.endsWith("-color") ? "text" : name.endsWith("-base") ? "background" : void 0;
var PALE2 = 0.7;
var DEEP2 = 0.1;
var NEARLY_WHITE = 0.9;
var NEARLY_BLACK = 0.01;
var FIXED2 = /[^-]-(?:overlay|backdrop|scrim|shadow|handle|swatch|loupe|thumb|knob|slider-button|node|logo|brands?|charts?|avatar|mockup)(?=-|$)|gradient/i;
function isPaletteStep(name, value, hues) {
  const target = value.match(/^var\(\s*(--[\w-]+)\s*\)$/)?.[1];
  const step = name.match(STEP)?.[1];
  if (JOINED.test(name) && hues.has(name.replace(JOINED, "")))
    return true;
  const isHue = (of) => hues.has(of.replace(/-(?:on|contrast)$/, ""));
  if (target && isHue(name) && isHue(target))
    return true;
  if (target && (step && target.match(STEP)?.[1] === step || target.replace(STEP, "") === name))
    return true;
  if (target && step && hues.has(name.replace(STEP, "")) && !STEP.test(target) && isPaletteColor(target, hues))
    return true;
  const channels = value.match(/^(?:rgb|hsl|oklch|oklab)a?\(\s*(?:from\s+)?var\(\s*(--[\w-]+?)-(?:rgb|hsl|oklch|oklab|channels)\s*\)/i)?.[1];
  if (channels && (name === channels || name.replace(STEP, "") === channels))
    return true;
  const used = [...value.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]);
  for (let cut = name.length; cut > 2; cut = name.lastIndexOf("-", cut - 1)) {
    const hue = name.slice(0, cut);
    if (!isPaletteColor(hue, hues) && !hues.has(hue))
      continue;
    const isOwn = !target || /^-(?:on|contrast|invert)$/.test(name.slice(cut));
    if (isOwn && used.every((of) => of === hue || of.startsWith(`${hue}-`)))
      return true;
    if (target && /^-(?:on|contrast|fg|foreground|invert|content)$/.test(name.slice(cut)) && isPaletteColor(hue, hues))
      return true;
  }
  if (!target && used.length === 1 && name.startsWith(`${used[0]}-`))
    return true;
  return false;
}
function checkThemeStatic(layers, config) {
  const [base, ...others] = config.themes;
  if (!base || others.length === 0) {
    throw new Error("theme-static-color needs at least two themes: a base and one override.");
  }
  const resolver = new ThemeResolver(layers, base.name);
  const themeNames = config.themes.map((theme) => theme.name);
  const allow = config.allow ?? [];
  const names = /* @__PURE__ */ new Set();
  for (const layer of layers.values())
    for (const name of layer.keys())
      names.add(name);
  const hues = findHues(names);
  const families = /* @__PURE__ */ new Map();
  const familyOf = (name) => kebab2(name).split("-").slice(0, 5).join("-");
  for (const { name: theme } of others) {
    for (const [name, own] of layers.get(theme)) {
      if (own !== layers.get(base.name).get(name))
        families.set(familyOf(name), (families.get(familyOf(name)) ?? 0) + 1);
    }
  }
  const isForgotten = (name) => {
    const role = roleOfToken(name);
    if (role !== "text" && role !== "background")
      return false;
    if (isPaletteColor(name, hues, config.palette) || /(?:^|-)(?:on|inverse|inverted|contrast|brand|light|lighter|lightest|dark|darker|darkest)(?:-|$)/.test(kebab2(name)))
      return false;
    if (others.some((theme) => layers.get(theme.name).has(name)))
      return false;
    if ((families.get(familyOf(name)) ?? 0) < 3)
      return false;
    const value = resolver.resolve(name, base.name).value;
    return isThemeableColor(value) && (role === "background" ? isPageLike(value) && luminance(value) !== void 0 : isTextLike(value));
  };
  const isCandidate = (name) => {
    const declaration = resolver.declaration(name, base.name);
    if (!declaration)
      return false;
    if (config.include?.length)
      return matchesAny(name, config.include);
    if (isPackage(declaration.file))
      return false;
    if (/-(?:light|dark|static)(?:-|$)/.test(kebab2(name)))
      return false;
    if (!declaration.value.includes("var("))
      return isForgotten(name);
    return !isPaletteStep(name, declaration.value, hues);
  };
  const resolved2 = /* @__PURE__ */ new Map();
  const valuesOf = (name) => {
    let values = resolved2.get(name);
    if (!values) {
      values = Object.fromEntries(themeNames.map((theme) => [theme, resolver.resolve(name, theme).value]));
      resolved2.set(name, values);
    }
    return values;
  };
  const changes = (values) => new Set(Object.values(values)).size > 1;
  const isSame = (theme, name) => layers.get(theme).get(name)?.value === layers.get(base.name).get(name)?.value;
  const isOwn = (theme, name) => {
    const own = layers.get(theme).get(name);
    return !!own && own !== layers.get(base.name).get(name);
  };
  const isCopy = new Map(others.map(({ name }) => {
    const set = [...layers.get(name).keys()].filter((property) => isOwn(name, property));
    return [name, set.filter((property) => isSame(name, property)).length > set.length / 2];
  }));
  const restatedOn = (name) => [
    ...new Set(others.filter((theme) => !isCopy.get(theme.name)).flatMap((theme) => resolver.resolve(name, theme.name).chain.filter((step) => isOwn(theme.name, step) && layers.get(theme.name).get(step).value.includes("var("))))
  ];
  const isPageLike = (value) => {
    const light = luminance(value);
    return light === void 0 || (isDark(base) ? light <= DEEP2 : light >= PALE2);
  };
  const isTextLike = (value) => {
    const light = luminance(value);
    return light !== void 0 && (isDark(base) ? light >= PALE2 : light <= DEEP2);
  };
  const isFillText = (value) => {
    const light = luminance(value);
    return light !== void 0 && (isDark(base) ? light <= NEARLY_BLACK : light >= NEARLY_WHITE);
  };
  const pairs = findPairs(names, config.pairs);
  const isStaticColor = (name) => {
    const values = valuesOf(name);
    return isThemeableColor(values[base.name]) && !changes(values);
  };
  const isInverted = (foreground, background) => {
    const front = luminance(valuesOf(foreground)[base.name]);
    const back = luminance(valuesOf(background)[base.name]);
    if (front === void 0 || back === void 0)
      return false;
    return contrast(front, back) >= READABLE3 && front > back === !isDark(base);
  };
  const pairing = (name) => {
    const isColor = (partner) => isThemeableColor(valuesOf(partner)[base.name]);
    const backgrounds = pairs.backgroundsOf(name).filter(isColor);
    const foregrounds = pairs.foregroundsOn(name).filter(isColor);
    const partners = [.../* @__PURE__ */ new Set([...backgrounds, ...foregrounds])];
    const consistent2 = partners.length > 0 && partners.every(isStaticColor) && backgrounds.every((background) => isInverted(name, background)) && foregrounds.every((foreground) => isInverted(foreground, name));
    const moving = foregrounds.length === 0 ? backgrounds.filter((background) => !isStaticColor(background)) : [];
    const ratiosOn = (others2) => others2.flatMap((other) => themeNames.map((theme) => {
      const one = luminance(valuesOf(name)[theme]);
      const two = luminance(valuesOf(other)[theme]);
      const ratio = one === void 0 || two === void 0 ? void 0 : contrast(one, two);
      return { other, theme, ratio };
    }));
    const ratios = ratiosOn(moving);
    const readable = moving.length > 0 && moving.length === backgrounds.length && ratios.every(({ ratio }) => ratio !== void 0 && ratio >= LEGIBLE3);
    const all = [...ratios, ...ratiosOn(foregrounds.filter((foreground) => !isStaticColor(foreground)))];
    const lost = all.filter(({ other, theme, ratio }) => {
      const inBase = all.find((entry) => entry.other === other && entry.theme === base.name).ratio;
      return theme !== base.name && ratio !== void 0 && ratio < LEGIBLE3 && inBase !== void 0 && inBase >= LEGIBLE3;
    }).sort((a, b) => a.ratio - b.ratio)[0];
    const isPair = partners.length > 0 && partners.every(isStaticColor);
    const isOnFill = isPair && !(backgrounds.length ? backgrounds : [name]).some((background) => isPageLike(valuesOf(background)[base.name]));
    return { consistent: consistent2 || isOnFill, readable, lost, isPair, pairedWith: partners.filter(isStaticColor) };
  };
  const themeAwareByValue = /* @__PURE__ */ new Map();
  for (const name of names) {
    if (config.include?.length && matchesAny(name, config.include))
      continue;
    if (!resolver.declaration(name, base.name))
      continue;
    const values = valuesOf(name);
    if (!changes(values))
      continue;
    const key2 = values[base.name].toLowerCase();
    themeAwareByValue.set(key2, [...themeAwareByValue.get(key2) ?? [], name]);
  }
  const isFixed = (name, value) => roleOfToken(name) === "background" && luminance(value) === 0;
  const findings = [];
  let checked = 0;
  let themeAware = 0;
  let consistent = 0;
  let restated = 0;
  let allowed = 0;
  const from = /* @__PURE__ */ new Map();
  for (const name of [...names].sort()) {
    if (!isCandidate(name))
      continue;
    const values = valuesOf(name);
    const baseValue = values[base.name];
    if (!isThemeableColor(baseValue))
      continue;
    if (baseValue.includes("var("))
      continue;
    checked++;
    if (changes(values)) {
      themeAware++;
      continue;
    }
    const restatedSteps = restatedOn(name);
    if ([name, ...restatedSteps].some((step) => isAllowed(allow, { rule: THEME_STATIC, name: step }))) {
      allowed++;
      continue;
    }
    const { consistent: isConsistent, readable, lost, isPair, pairedWith } = pairing(name);
    if (readable || isConsistent) {
      consistent++;
      continue;
    }
    const role = roleOfToken(name) ?? roleByEnding(kebab2(name));
    const isSurface = role === "background" && luminance(baseValue) !== void 0 && isPageLike(baseValue);
    const isRestated = restatedSteps.length > 0;
    if (isRestated)
      restated++;
    if (!lost) {
      if (isRestated && (!isSurface || pairedWith.length > 0))
        continue;
      if (isTranslucent(baseValue) || FIXED2.test(kebab2(name)) || isFixed(name, baseValue))
        continue;
      const isMid = showsOnBoth(baseValue);
      if (!isPair && (isBright(baseValue) || isMid && !isNeutral(baseValue)))
        continue;
      if (!isPair && role === "text" && isFillText(baseValue))
        continue;
    }
    const declaration = resolver.declaration(name, base.name);
    const forgotten = !declaration.value.includes("var(") && !config.include?.length;
    const isProven = !!lost || !forgotten && (!isRestated && (isSurface || role === "text" && isTextLike(baseValue)));
    const chain = [name, ...resolver.resolve(name, base.name).chain.filter((step) => step !== name)];
    const state = stateOfToken(name);
    const rank = (token) => suits(token, role, state) * 2 + Number(token.includes("semantic"));
    const suggestions = (themeAwareByValue.get(baseValue.toLowerCase()) ?? []).filter((token) => suits(token, role, state) >= 0).sort((a, b) => rank(b) - rank(a)).slice(0, 3);
    const setAgain = restatedSteps.at(-1);
    if (isRestated && !lost && setAgain !== name && isCandidate(setAgain)) {
      from.set(setAgain, [...from.get(setAgain) ?? [], name]);
      continue;
    }
    const otherNames = others.map((theme) => theme.name).join(" or ");
    findings.push({
      rule: THEME_STATIC,
      severity: isProven ? "error" : "warning",
      property: name,
      message: isRestated && !lost ? `${name} is ${baseValue} in every theme, because ${setAgain === name ? "it" : setAgain} is set again in ${otherNames} and comes to the same value. That may be a decision, but it leaves a light surface there. If it is one, add ${setAgain} to "allow" with a reason; if not, give it its own value there.` : forgotten && !lost ? `${name} is ${baseValue} in every theme. ${otherNames} sets ${families.get(familyOf(name))} tokens like it and not this one, so it leaves ${role === "text" ? "text" : "a surface"} made for ${base.name} there.` : `${name} is ${baseValue} in every theme. Its chain (${chain.join(" → ")}) never reaches a token that ${otherNames} overrides, so it can't follow the theme.` + (lost ? ` ${pairs.foregroundsOn(name).includes(lost.other) ? "With" : "On"} ${lost.other} its contrast in ${lost.theme} is ${lost.ratio.toFixed(2)}:1.` : "") + (suggestions.length ? ` Did you mean ${suggestions.join(" or ")}?` : "") + (pairedWith.length ? ` ${pairedWith.join(", ")} is static with it, so move them together.` : ""),
      file: declaration.file,
      line: declaration.line,
      endLine: declaration.endLine,
      cause: forgotten && !lost ? `${THEME_STATIC} forgotten` : void 0,
      values,
      chain,
      suggestions,
      pairedWith,
      restated: restatedSteps
    });
  }
  for (const finding of findings) {
    const others2 = from.get(finding.property);
    if (!others2)
      continue;
    const named = others2.slice(0, 3).join(", ") + (others2.length > 3 ? ` and ${others2.length - 3} more` : "");
    finding.message += ` It is also why ${named} ${others2.length === 1 ? "is" : "are"} the same everywhere.`;
  }
  return { findings, stats: { checked, themeAware, consistent, restated, allowed } };
}

// packages/core/dist/tokens.js
var import_node_path9 = require("node:path");
var at = (place) => `${place.file}:${place.line}`;
var isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function cssName(path, prefix) {
  const named = path.at(-1) === "$root" ? path.slice(0, -1) : path;
  const words2 = [...prefix ? [prefix] : [], ...named].join(" ").replace(new RegExp("([\\p{Ll}\\d])(\\p{Lu})", "gu"), "$1 $2").replace(new RegExp("(\\p{Lu})(\\p{Lu}\\p{Ll})", "gu"), "$1 $2").split(/[^\p{L}\d]+/u).filter(Boolean);
  return `--${words2.join("-").toLowerCase()}`;
}
function expand2(paths, view) {
  return paths.flatMap((given) => {
    const path = (0, import_node_path9.resolve)(given);
    const files = view.list(path);
    if (!files)
      throw new Error(`Token file not found: ${path}`);
    if (files.length === 1 && files[0] === path)
      return files;
    return files.filter((file) => {
      const name = (0, import_node_path9.basename)(file);
      return /\.jsonc?$/.test(name) && !/^\$|\.resolver\.json$/.test(name);
    });
  });
}
function readFile(file, view) {
  if ((0, import_node_path9.basename)(file).endsWith(".resolver.json")) {
    throw new Error(`${file}: resolver documents aren't supported yet. List the token files themselves.`);
  }
  const text2 = view.read(file);
  const errors = [];
  const tree = parseTree2(text2, errors, { allowTrailingComma: true });
  const lineAt = (offset) => text2.slice(0, offset).split("\n").length;
  const [error] = errors;
  if (error)
    throw new Error(`${file}:${lineAt(error.offset)}: ${printParseErrorCode(error.error)}`);
  if (tree?.type !== "object")
    throw new Error(`${file}: a token file must be a JSON object.`);
  const document2 = getNodeValue2(tree);
  const valueKey = /"\$(?:value|ref)"\s*:/.test(text2) ? "$value" : "value";
  const property = (node, key2) => node.children?.find((child) => child.children?.[0]?.value === key2)?.children?.[1];
  const isToken = (node) => property(node, valueKey) !== void 0 || valueKey === "$value" && typeof property(node, "$ref")?.value === "string";
  const readGroup = (node) => {
    const group = { kind: "group", children: /* @__PURE__ */ new Map(), file, line: lineAt(node.offset) };
    for (const child of node.children ?? []) {
      const [keyNode, valueNode] = child.children ?? [];
      if (!keyNode || !valueNode)
        continue;
      const key2 = keyNode.value;
      if (key2 === "$extends" && typeof valueNode.value === "string") {
        group.extends = valueNode.value.replace(/^\{|\}$/g, "").trim();
        continue;
      }
      if (key2.startsWith("$") && key2 !== "$root" || valueNode.type !== "object")
        continue;
      if (!isToken(valueNode)) {
        group.children.set(key2, readGroup(valueNode));
        continue;
      }
      const line = lineAt(keyNode.offset);
      const nested = valueNode.children?.find((inner) => {
        const [innerKey, innerValue] = inner.children ?? [];
        return valueKey === "$value" && innerValue?.type === "object" && !String(innerKey?.value).startsWith("$") && isToken(innerValue);
      });
      if (nested) {
        throw new Error(`${file}:${line}: "${key2}" has a value and also holds the token "${nested.children[0].value}". Move its own value to "$root".`);
      }
      const raw = getNodeValue2(valueNode);
      const value = valueKey in raw ? raw[valueKey] : { $ref: raw.$ref };
      const endLine = lineAt(valueNode.offset + valueNode.length);
      group.children.set(key2, { kind: "token", raw, value, document: document2, file, line, endLine });
    }
    return group;
  };
  return readGroup(tree);
}
function merge(into, from) {
  if (from.extends)
    into.extends = from.extends;
  for (const [key2, node] of from.children) {
    const existing = into.children.get(key2);
    if (existing?.kind === "group" && node.kind === "group")
      merge(existing, node);
    else
      into.children.set(key2, node);
  }
}
function readSet(files, view) {
  const root2 = { kind: "group", children: /* @__PURE__ */ new Map(), file: files[0] ?? "", line: 1 };
  for (const file of expand2(files, view))
    merge(root2, readFile(file, view));
  return root2;
}
function find(root2, path) {
  let node = root2;
  for (const key2 of path.split("."))
    node = node?.kind === "group" ? node.children.get(key2) : void 0;
  return node;
}
function applyExtends(root2, base) {
  const done = /* @__PURE__ */ new Set();
  const visit2 = (group, trail) => {
    if (done.has(group))
      return;
    if (trail.includes(group))
      throw new Error(`${at(group)}: $extends goes around in a circle.`);
    if (group.extends) {
      const target = find(root2, group.extends);
      if (target?.kind === "group") {
        visit2(target, [...trail, group]);
        inherit(group, target);
      } else if (!base || find(base, group.extends)?.kind !== "group") {
        throw new Error(`${at(group)}: $extends names {${group.extends}}, which is not a group.`);
      }
    }
    for (const child of group.children.values()) {
      if (child.kind === "group")
        visit2(child, [...trail, group]);
    }
    done.add(group);
  };
  const inherit = (into, from) => {
    for (const [key2, node] of from.children) {
      const own = into.children.get(key2);
      if (!own) {
        into.children.set(key2, node.kind === "token" ? node : copy(node));
      } else if (own.kind === "group" && node.kind === "group")
        inherit(own, node);
    }
  };
  const copy = (group) => {
    const made = { ...group, children: /* @__PURE__ */ new Map() };
    inherit(made, group);
    return made;
  };
  visit2(root2, []);
}
function flatten(group, path = []) {
  return [...group.children].flatMap(([key2, node]) => node.kind === "token" ? [{ path: [...path, key2], token: node }] : flatten(node, [...path, key2]));
}
function pointer(document2, ref, where) {
  let node = document2;
  for (const part of ref.slice(2).split("/")) {
    const key2 = part.replace(/~1/g, "/").replace(/~0/g, "~");
    node = Array.isArray(node) ? node[Number(key2)] : isObject(node) ? node[key2] : void 0;
  }
  if (node === void 0)
    throw new Error(`${where}: $ref ${ref} points at nothing.`);
  return node;
}
function loadTokenLayers(files, themes, prefix, view = disk) {
  const [base, ...others] = themes;
  const layers = new Map(themes.map((theme) => [theme.name, /* @__PURE__ */ new Map()]));
  if (!base)
    return layers;
  const baseRoot = readSet([...files, ...base.tokens ?? []], view);
  applyExtends(baseRoot, void 0);
  const baseEntries = flatten(baseRoot);
  const baseNames = /* @__PURE__ */ new Map();
  const index = (entries, names) => {
    const taken = /* @__PURE__ */ new Map();
    for (const entry of entries) {
      const name = cssName(entry.path, prefix);
      const other = taken.get(name);
      if (other) {
        throw new Error(`${at(entry.token)}: ${entry.path.join(".")} and ${other.path.join(".")} (${at(other.token)}) are both ${name}.`);
      }
      taken.set(name, entry);
      names.set(entry.path.join("."), name);
    }
  };
  index(baseEntries, baseNames);
  const declare = (theme, entry, value, names) => {
    const { token } = entry;
    const where = `${at(token)} (${entry.path.join(".")})`;
    const nameOf = (path) => names.get(path) ?? baseNames.get(path);
    const css = (part, depth = 0) => {
      if (depth > 20)
        throw new Error(`${where}: its $ref goes around in a circle.`);
      if (typeof part === "string") {
        return part.replace(/\{([^{}]+)\}/g, (_, inner) => {
          const path = inner.trim();
          const name = nameOf(path) ?? nameOf(path.replace(/\.\$?value$/, ""));
          if (!name)
            throw new Error(`${where}: {${path}} is not a token in the files listed.`);
          return `var(${name})`;
        });
      }
      if (Array.isArray(part))
        return part.map((item) => css(item, depth)).join(", ");
      if (!isObject(part))
        return part === null || part === void 0 ? "" : String(part);
      if (typeof part.$ref === "string") {
        if (!part.$ref.startsWith("#/")) {
          throw new Error(`${where}: $ref ${part.$ref} is in another file, which isn't supported yet.`);
        }
        const path = part.$ref.slice(2).replace(/\/\$value$/, "").split("/").map((key2) => key2.replace(/~1/g, "/").replace(/~0/g, "~")).join(".");
        const name = nameOf(path);
        return name ? `var(${name})` : css(pointer(token.document, part.$ref, where), depth + 1);
      }
      if (isColorObject(part)) {
        const literal = (item) => isObject(item) && typeof item.$ref === "string" && item.$ref.startsWith("#/") ? pointer(token.document, item.$ref, where) : item;
        return cssColor({
          colorSpace: part.colorSpace,
          components: part.components.map(literal),
          alpha: literal(part.alpha)
        });
      }
      if ("value" in part && "unit" in part)
        return `${css(part.value, depth)}${css(part.unit, depth)}`;
      return Object.values(part).map((item) => css(item, depth)).join(" ");
    };
    const declaration = {
      name: cssName(entry.path, prefix),
      value: css(value),
      file: token.file,
      line: token.line,
      endLine: token.endLine
    };
    layers.get(theme).set(declaration.name, declaration);
  };
  for (const entry of baseEntries)
    declare(base.name, entry, entry.token.value, baseNames);
  for (const theme of others) {
    if (theme.valueAt !== void 0) {
      const keys = [theme.valueAt].flat();
      for (const entry of baseEntries) {
        let value = entry.token.raw;
        for (const key2 of keys)
          value = isObject(value) ? value[key2] : void 0;
        if (value !== void 0)
          declare(theme.name, entry, value, baseNames);
      }
    }
    if (theme.tokens?.length) {
      const root2 = readSet(theme.tokens, view);
      applyExtends(root2, baseRoot);
      const entries = flatten(root2);
      const names = /* @__PURE__ */ new Map();
      index(entries, names);
      for (const entry of entries)
        declare(theme.name, entry, entry.token.value, names);
    }
  }
  const resolver = new ThemeResolver(layers, base.name);
  for (const theme of themes) {
    for (const name of /* @__PURE__ */ new Set([...layers.get(base.name).keys(), ...layers.get(theme.name).keys()])) {
      const [looped] = resolver.resolve(name, theme.name).unresolved;
      if (!looped)
        continue;
      const declaration = resolver.declaration(looped, theme.name);
      throw new Error(`${at(declaration)}: ${looped} refers back to itself in the ${theme.name} theme.`);
    }
  }
  return layers;
}

// packages/core/dist/packages.js
var import_node_crypto = require("node:crypto");
var import_node_fs4 = require("node:fs");
var import_node_path10 = require("node:path");
var READ = /* @__PURE__ */ new Set([".css", ".scss", ".js", ".mjs", ".cjs", ".jsx", ".astro", ".vue", ".svelte"]);
var MAX_SIZE2 = 4 * 1024 * 1024;
var SEARCH = 2;
var SKIPPED = /* @__PURE__ */ new Set(["node_modules", ".cache", ".bin", "test", "tests", "__tests__"]);
function manifest(dir) {
  try {
    return JSON.parse((0, import_node_fs4.readFileSync)((0, import_node_path10.join)(dir, "package.json"), "utf8"));
  } catch {
    return void 0;
  }
}
function installed(name, from) {
  for (let dir = from; ; dir = (0, import_node_path10.dirname)(dir)) {
    const path = (0, import_node_path10.join)(dir, "node_modules", name);
    if ((0, import_node_fs4.existsSync)((0, import_node_path10.join)(path, "package.json"))) {
      try {
        return (0, import_node_fs4.realpathSync)(path);
      } catch {
        return void 0;
      }
    }
    if ((0, import_node_path10.dirname)(dir) === dir)
      return void 0;
  }
}
function dependenciesOf(root2) {
  let project = (0, import_node_path10.resolve)(root2);
  while (!(0, import_node_fs4.existsSync)((0, import_node_path10.join)(project, "package.json"))) {
    if ((0, import_node_path10.dirname)(project) === project)
      return { dirs: [], key: "" };
    project = (0, import_node_path10.dirname)(project);
  }
  const found = /* @__PURE__ */ new Map();
  const queue = [];
  const add = (from, deps, all) => {
    const names = { ...deps?.dependencies, ...deps?.peerDependencies, ...deps?.optionalDependencies, ...all ? deps?.devDependencies : {} };
    for (const name of Object.keys(names))
      queue.push([name, from]);
  };
  add(project, manifest(project), true);
  while (queue.length) {
    const [name, from] = queue.pop();
    const dir = installed(name, from);
    if (!dir || found.has(dir))
      continue;
    const own = manifest(dir);
    found.set(dir, own?.version ?? "");
    add(dir, own, false);
  }
  const dirs = [...found.keys()].sort();
  const key2 = (0, import_node_crypto.createHash)("sha1").update([`search ${SEARCH}`, ...dirs.map((dir) => `${dir}@${found.get(dir)}`)].join("\n")).digest("hex");
  return { project, dirs, key: key2 };
}
var remembered = /* @__PURE__ */ new Map();
function cacheFile(project) {
  return (0, import_node_path10.join)(project, "node_modules", ".cache", "offplumb", "packages.json");
}
function recall(project, key2) {
  const inMemory = remembered.get(key2);
  if (inMemory)
    return inMemory;
  const known = /* @__PURE__ */ new Map();
  try {
    const saved = JSON.parse((0, import_node_fs4.readFileSync)(cacheFile(project), "utf8"));
    if (saved.key === key2)
      for (const [name, set] of Object.entries(saved.names))
        known.set(name, set);
  } catch {
  }
  remembered.set(key2, known);
  return known;
}
function save(project, key2, known) {
  try {
    if (!(0, import_node_fs4.existsSync)((0, import_node_path10.join)(project, "node_modules")))
      return;
    (0, import_node_fs4.mkdirSync)((0, import_node_path10.dirname)(cacheFile(project)), { recursive: true });
    (0, import_node_fs4.writeFileSync)(cacheFile(project), JSON.stringify({ key: key2, names: Object.fromEntries(known) }));
  } catch {
  }
}
function sets(text2, name) {
  for (let at2 = text2.indexOf(name); at2 !== -1; at2 = text2.indexOf(name, at2 + 1)) {
    const before = text2[at2 - 1] ?? "";
    const after = text2.slice(at2 + name.length, at2 + name.length + 8);
    if (/[\w-]/.test(before) || /^[\w-]/.test(after))
      continue;
    if (/^['"`]?\s*:/.test(after) || /['"`]/.test(before) && /^['"`]/.test(after))
      return true;
  }
  return false;
}
function passedIn(text2) {
  const names = [];
  for (const [, inside] of text2.matchAll(/define:vars=\{\{([^}]*)\}\}/g)) {
    for (const part of inside.split(",")) {
      const key2 = part.split(":")[0].trim().replace(/^['"`]|['"`]$/g, "");
      if (/^[\w-]+$/.test(key2))
        names.push(`--${key2}`);
    }
  }
  return names;
}
function setByPackages(root2, wanted, styles = []) {
  const left = new Set(wanted);
  const found = /* @__PURE__ */ new Set();
  for (const project of projectsOf([root2, ...styles.map((path) => (0, import_node_path10.resolve)(root2, path))])) {
    for (const name of search(project, left)) {
      found.add(name);
      left.delete(name);
    }
  }
  return found;
}
function projectsOf(paths) {
  const projects = /* @__PURE__ */ new Set();
  for (const path of paths) {
    for (let dir = (0, import_node_path10.resolve)(path); ; dir = (0, import_node_path10.dirname)(dir)) {
      if ((0, import_node_fs4.existsSync)((0, import_node_path10.join)(dir, "package.json"))) {
        projects.add(dir);
        break;
      }
      if ((0, import_node_path10.dirname)(dir) === dir)
        break;
    }
  }
  return [...projects];
}
function classesInPackages(root2, classes) {
  const found = search(root2, new Set([...classes].map((name) => `.${name}`)));
  return new Set([...found].map((key2) => key2.slice(1)));
}
function hasWord(text2, name) {
  for (let at2 = text2.indexOf(name); at2 !== -1; at2 = text2.indexOf(name, at2 + 1)) {
    if (!/[\w-]/.test(text2[at2 - 1] ?? "") && !/[\w-]/.test(text2[at2 + name.length] ?? ""))
      return true;
  }
  return false;
}
function startsOf(name) {
  const starts = [];
  for (let at2 = 1; at2 < name.length; at2++)
    if (name[at2] === "-" || name[at2] === "_")
      starts.push(name.slice(0, at2 + 1));
  return starts;
}
function builds(text2, start) {
  for (let at2 = text2.indexOf(start); at2 !== -1; at2 = text2.indexOf(start, at2 + 1)) {
    if (/[\w-]/.test(text2[at2 - 1] ?? ""))
      continue;
    const after = text2.slice(at2 + start.length, at2 + start.length + 4);
    if (after.startsWith("${") || /^['"]\s*\+/.test(after))
      return true;
  }
  return false;
}
function search(root2, names) {
  const found = /* @__PURE__ */ new Set();
  if (names.size === 0)
    return found;
  const { project, dirs, key: key2 } = dependenciesOf(root2);
  if (!project || dirs.length === 0)
    return found;
  const known = recall(project, key2);
  const left = new Set([...names].filter((name) => !known.has(name)));
  const searched = [...left];
  const readFile2 = (path) => {
    let bytes;
    try {
      if ((0, import_node_fs4.statSync)(path).size > MAX_SIZE2)
        return;
      bytes = (0, import_node_fs4.readFileSync)(path);
    } catch {
      return;
    }
    let text2;
    if (path.endsWith(".astro") && bytes.includes("define:vars")) {
      text2 = bytes.toString("utf8");
      for (const name of passedIn(text2))
        left.delete(name);
    }
    for (const name of left) {
      if (name.startsWith(".")) {
        const word = name.slice(1);
        const starts2 = startsOf(word).filter((start) => bytes.includes(start));
        if (!starts2.length && !bytes.includes(word))
          continue;
        text2 ??= bytes.toString("utf8");
        if (hasWord(text2, word) || starts2.some((start) => builds(text2, start)))
          left.delete(name);
        continue;
      }
      const starts = startsOf(name).filter((start) => start.length > 3 && bytes.includes(start));
      if (!starts.length && !bytes.includes(name))
        continue;
      text2 ??= bytes.toString("utf8");
      if (sets(text2, name) || starts.some((start) => builds(text2, start) && hasWord(text2, name.slice(start.length))))
        left.delete(name);
    }
  };
  const walk = (dir) => {
    let entries;
    try {
      entries = (0, import_node_fs4.readdirSync)(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (left.size === 0)
        return;
      const path = (0, import_node_path10.join)(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED.has(entry.name))
          walk(path);
      } else if (entry.isFile() && READ.has((0, import_node_path10.extname)(entry.name)) && !/\.(?:d\.ts|map)$/.test(entry.name)) {
        readFile2(path);
      }
    }
  };
  if (left.size) {
    for (const dir of dirs) {
      if (left.size === 0)
        break;
      walk(dir);
    }
    for (const name of searched)
      known.set(name, !left.has(name));
    save(project, key2, known);
  }
  for (const name of names)
    if (known.get(name))
      found.add(name);
  return found;
}

// packages/core/dist/unused.js
var import_node_fs5 = require("node:fs");
var import_node_path11 = require("node:path");
var CODE = /* @__PURE__ */ new Set([
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".mts",
  ".cts",
  ".html",
  ".htm",
  ".vue",
  ".svelte",
  ".astro",
  ".md",
  ".mdx",
  ".json",
  ".php",
  ".twig",
  ".hbs",
  ".handlebars",
  ".ejs",
  ".erb",
  ".liquid",
  ".njk",
  ".jinja",
  ".j2",
  ".heex",
  ".eex",
  ".cshtml",
  ".razor",
  ".py",
  ".rb",
  ".go",
  ".rs",
  ".java",
  ".kt",
  ".cs",
  ".dart",
  ".xml"
]);
var DATA = /* @__PURE__ */ new Set([".json", ".md", ".mdx", ".xml"]);
var STYLESHEETS = /* @__PURE__ */ new Set([".css", ".scss", ".sass", ".less", ".styl", ".pcss", ".postcss"]);
var SKIPPED2 = /* @__PURE__ */ new Set([
  "node_modules",
  ".git",
  "__tests__",
  "__mocks__",
  "dist",
  "build",
  "out",
  "coverage",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".output",
  ".turbo",
  ".cache",
  ".vercel",
  ".netlify",
  "vendor",
  "target",
  ".venv",
  "venv",
  "__pycache__",
  "storybook-static"
]);
var LOCKFILES = /^(?:package-lock|npm-shrinkwrap|composer\.lock|yarn\.lock|pnpm-lock)\b/;
var TESTS = /\.(?:test|spec)\.\w+$/;
var MAX_SIZE3 = 2 * 1024 * 1024;
var MAX_FILES = 4e4;
function repositoryOf(dir, root2) {
  let packageDir;
  for (let at2 = (0, import_node_path11.resolve)(dir); ; at2 = (0, import_node_path11.dirname)(at2)) {
    if ((0, import_node_fs5.existsSync)((0, import_node_path11.join)(at2, ".git")))
      return at2;
    if (!packageDir && (0, import_node_fs5.existsSync)((0, import_node_path11.join)(at2, "package.json")))
      packageDir = at2;
    if ((0, import_node_path11.dirname)(at2) === at2)
      return packageDir ?? (0, import_node_path11.resolve)(root2);
  }
}
var remembered2 = /* @__PURE__ */ new Map();
function forgetUsage() {
  remembered2.clear();
}
function usageIn(folder) {
  if (!remembered2.has(folder))
    remembered2.set(folder, readUsage(folder));
  return remembered2.get(folder);
}
function readUsage(folder) {
  const usage = { words: /* @__PURE__ */ new Set(), importers: /* @__PURE__ */ new Map(), aliased: [], composed: /* @__PURE__ */ new Set(), keys: /* @__PURE__ */ new Set(), prefixes: [], scoped: [], strings: /* @__PURE__ */ new Set(), whole: /* @__PURE__ */ new Set(), files: /* @__PURE__ */ new Set(), builtNames: false };
  const prefixes = /* @__PURE__ */ new Set();
  let files = 0;
  let code = 0;
  const read = (path, extension) => {
    let text2;
    try {
      if ((0, import_node_fs5.statSync)(path).size > MAX_SIZE3)
        return;
      text2 = (0, import_node_fs5.readFileSync)(path, "utf8");
    } catch {
      return;
    }
    for (const [name] of text2.matchAll(/[\w.@-]+\.(?:css|pcss|postcss)\b/gi))
      usage.files.add((0, import_node_path11.basename)(name).toLowerCase());
    const loads = text2.replace(/\bdeclare\s+module\s+(['"`])[^'"`]*\1/g, "");
    if (/(?:\}|\*|['"`]\s*\+\s*\w+\s*\+\s*['"`])\.(?:module\.)?css\b/.test(loads))
      usage.builtNames = true;
    if (STYLESHEETS.has(extension)) {
      for (const [, names] of text2.matchAll(/composes\s*:\s*([^;}]+)/g)) {
        for (const [name] of names.matchAll(/[A-Za-z_][\w-]*/g))
          usage.composed.add(name);
      }
      return;
    }
    if (!DATA.has(extension))
      code++;
    let plain3 = withoutCss(path, text2);
    if (extension === ".md" || extension === ".mdx")
      plain3 = plain3.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1/gm, "").replace(/`[^`\n]+`/g, "");
    for (const [word] of plain3.matchAll(/[A-Za-z_][\w-]*/g))
      usage.words.add(word);
    for (const [, key2] of plain3.matchAll(/\??\.([A-Za-z_$][\w$]*)/g))
      usage.keys.add(key2);
    for (const [, , key2] of plain3.matchAll(/\[\s*(['"`])([\w-]+)\1\s*\]/g))
      usage.keys.add(key2);
    for (const [, inside] of plain3.matchAll(/\{([^{}]*)\}\s*=\s*[\w$.]+/g)) {
      for (const [name] of inside.matchAll(/[A-Za-z_$][\w$]*/g))
        usage.keys.add(name);
    }
    for (const [, , quoted] of plain3.matchAll(/(['"`])([\w -]+)\1/g))
      for (const word of quoted.split(" "))
        if (word)
          usage.strings.add(word);
    readModuleImports(path, plain3, usage);
    for (const [, name, from] of plain3.matchAll(/import\s+(\w+)\s+from\s+['"]([^'"]+\.module\.\w+)['"]/g)) {
      if (new RegExp(`(?<![\\w.$])${name}(?![\\w$.]|\\s*(?:\\?\\.|\\[\\s*['"\`]))`, "g").test(plain3.replace(/import\s+\w+\s+from/g, ""))) {
        usage.whole.add((0, import_node_path11.basename)(from).toLowerCase());
      }
    }
    for (const [, , pattern] of plain3.matchAll(/generateScopedName\s*:\s*(['"`])([^'"`]+)\1/g)) {
      const parts = pattern.split(/\[[\w:]+\]/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      usage.scoped.push(new RegExp(`^${parts.join("[\\w-]+")}$`));
    }
    const classy = plain3.replace(/(?<![\w-])(?:id|htmlFor|for|key|name|href|to|aria-[\w-]+|data-[\w-]+)\s*[=:]\s*\{?\s*`[^`]*`/g, "");
    for (const [, start] of classy.matchAll(/(?<![\w#-])([A-Za-z_][\w-]*[-_])\$\{/g))
      prefixes.add(start);
    for (const [, , start] of classy.matchAll(/(['"])([A-Za-z_][\w-]*[-_])\1\s*\+/g))
      prefixes.add(start);
  };
  const walk = (dir) => {
    let entries;
    try {
      entries = (0, import_node_fs5.readdirSync)(dir, { withFileTypes: true });
    } catch {
      return true;
    }
    for (const entry of entries) {
      const path = (0, import_node_path11.join)(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED2.has(entry.name) && !walk(path))
          return false;
      } else if (entry.isFile()) {
        const extension = (0, import_node_path11.extname)(entry.name).toLowerCase();
        if (!CODE.has(extension) && !STYLESHEETS.has(extension))
          continue;
        if (LOCKFILES.test(entry.name) || TESTS.test(entry.name))
          continue;
        if (++files > MAX_FILES)
          return false;
        read(path, extension);
      }
    }
    return true;
  };
  if (!walk(folder) || code === 0)
    return void 0;
  usage.prefixes = [...prefixes];
  return usage;
}
function readModuleImports(path, plain3, usage) {
  const imports = [...plain3.matchAll(/(?:\b(import|export)\s+([^;'"]*?)\s*\bfrom|\brequire\(|\bimport\(?)\s*['"]([^'"]+\.module\.\w+)['"]/g)];
  if (!imports.length)
    return;
  const keys = /* @__PURE__ */ new Set();
  const strings = /* @__PURE__ */ new Set();
  for (const [, key2] of plain3.matchAll(/\??\.([A-Za-z_$][\w$]*)/g))
    keys.add(key2);
  for (const [, , key2] of plain3.matchAll(/\[\s*(['"`])([\w-]+)\1\s*\]/g))
    keys.add(key2);
  for (const [, inside] of plain3.matchAll(/\{([^{}]*)\}\s*(?:=\s*[\w$.]+|from\b)/g)) {
    for (const [name] of inside.matchAll(/[A-Za-z_$][\w$]*/g))
      keys.add(name);
  }
  for (const [, , quoted] of plain3.matchAll(/(['"`])([\w -]+)\1/g))
    for (const word of quoted.split(" "))
      if (word)
        strings.add(word);
  const rest = plain3.replace(/import\s+(?:\*\s+as\s+)?\w+\s+from/g, "");
  for (const [, keyword, what, specifier] of imports) {
    const name = what?.match(/^(?:\*\s+as\s+)?([A-Za-z_$][\w$]*)/)?.[1];
    const whole = keyword === "export" || !!name && new RegExp(`(?<![\\w.$])${name.replace(/\$/g, "\\$")}(?![\\w$.]|\\s*(?:\\?\\.|\\[\\s*['"\`]))`).test(rest);
    const use = { keys, strings, whole };
    if (specifier.startsWith(".")) {
      const target = (0, import_node_path11.resolve)((0, import_node_path11.dirname)(path), specifier);
      if (!usage.importers.has(target))
        usage.importers.set(target, []);
      usage.importers.get(target).push(use);
    } else {
      const parts = specifier.split("/");
      usage.aliased.push({ tail: parts.length > 1 ? parts.slice(1).join("/") : specifier, use });
    }
  }
}
function classesIn(selector) {
  let plain3 = selector.replace(/"[^"]*"|'[^']*'/g, "").replace(/\[[^\]]*\]/g, "");
  for (let before = ""; before !== plain3; ) {
    before = plain3;
    plain3 = plain3.replace(/:{1,2}[\w-]+\([^()]*\)/g, "");
  }
  return [...plain3.matchAll(/\.(-?[A-Za-z_][\w-]*)(?![\w\\-])/g)].map((match) => match[1]);
}
function selectorList(selector) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < selector.length; index++) {
    const char = selector[index];
    if (char === "(" || char === "[")
      depth++;
    else if (char === ")" || char === "]")
      depth--;
    else if (char === "," && depth === 0) {
      parts.push(selector.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(selector.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}
var FROM_A_LIBRARY = /(?:^|[-_])[A-Z]/;
var camel = (name) => name.replace(/[-_]+([a-z0-9])/g, (_, letter) => letter.toUpperCase());
var isModule = (file) => /\.module\.[\w]+$/.test(file);
function packageKind(file, top) {
  for (let dir = (0, import_node_path11.dirname)(file); ; dir = (0, import_node_path11.dirname)(dir)) {
    const path = (0, import_node_path11.join)(dir, "package.json");
    if ((0, import_node_fs5.existsSync)(path)) {
      try {
        const manifest2 = JSON.parse((0, import_node_fs5.readFileSync)(path, "utf8"));
        if (manifest2.private === true)
          return "own";
        const fields = ["exports", "module", "style", "types", "typings", "publishConfig", "files"];
        return fields.some((field) => field in manifest2) ? "published" : "own";
      } catch {
        return void 0;
      }
    }
    if (dir === top || (0, import_node_path11.dirname)(dir) === dir)
      return void 0;
  }
}
var unusedKey = (file, line) => `${file}:${line}`;
function unusedStyles(declarations, root2, loaded = []) {
  const unused = /* @__PURE__ */ new Map();
  if (!(0, import_node_fs5.existsSync)((0, import_node_path11.resolve)(root2)))
    return unused;
  const given = new Set([...loaded].map((path) => (0, import_node_path11.resolve)(path)));
  const folders = /* @__PURE__ */ new Map();
  const folderOf = (file) => {
    const dir = (0, import_node_path11.dirname)(file);
    if (!folders.has(dir))
      folders.set(dir, repositoryOf(dir, root2));
    return folders.get(dir);
  };
  const kinds = /* @__PURE__ */ new Map();
  const kindOf = (file) => {
    if (!kinds.has(file))
      kinds.set(file, packageKind(file, folderOf(file)));
    return kinds.get(file);
  };
  const isPublished = (file) => kindOf(file) === "published";
  const ours = declarations.filter((declaration) => !isPublished(declaration.file) && usageIn(folderOf(declaration.file)));
  const usageOf = (file) => usageIn(folderOf(file));
  const inCode = (name, file) => {
    const usage = usageOf(file);
    if (FROM_A_LIBRARY.test(name) || usage.prefixes.some((start) => name.startsWith(start)))
      return true;
    if (usage.scoped.some((pattern) => pattern.test(name)))
      return true;
    if (!isModule(file))
      return usage.words.has(name);
    if (usage.composed.has(name))
      return true;
    const path = (0, import_node_path11.resolve)(file);
    const slashed = path.replaceAll("\\", "/");
    const users = [...usage.importers.get(path) ?? [], ...usage.aliased.filter(({ tail }) => slashed.endsWith(`/${tail}`)).map(({ use }) => use)];
    if (users.length)
      return users.some((use) => use.whole || use.keys.has(name) || use.keys.has(camel(name)) || use.strings.has(name));
    return usage.whole.has((0, import_node_path11.basename)(file).toLowerCase()) || usage.keys.has(name) || usage.keys.has(camel(name)) || usage.strings.has(name);
  };
  const classesOf = /* @__PURE__ */ new Map();
  const candidates = /* @__PURE__ */ new Map();
  for (const { file, within } of ours) {
    if (!classesOf.has(file))
      classesOf.set(file, /* @__PURE__ */ new Set());
    for (const selector of within.flatMap(selectorList)) {
      for (const name of classesIn(selector)) {
        classesOf.get(file).add(name);
        if (isModule(file) || inCode(name, file))
          continue;
        const from = (0, import_node_path11.dirname)(file);
        if (!candidates.has(from))
          candidates.set(from, /* @__PURE__ */ new Set());
        candidates.get(from).add(name);
      }
    }
  }
  const fromPackages = new Map([...candidates].map(([from, names]) => [from, classesInPackages(from, names)]));
  const isUsed = (name, file) => inCode(name, file) || !!fromPackages.get((0, import_node_path11.dirname)(file))?.has(name);
  const seen = new Set([...classesOf].filter(([file, names]) => [...names].some((name) => isUsed(name, file))).map(([file]) => file));
  for (const declaration of ours) {
    const { file, line, within } = declaration;
    const usage = usageOf(file);
    const name = (0, import_node_path11.basename)(file);
    const own = kindOf(file) === "own";
    if (own && (0, import_node_path11.extname)(file) === ".css" && !given.has((0, import_node_path11.resolve)(file)) && !usage.builtNames && !usage.files.has(name.toLowerCase())) {
      unused.set(unusedKey(file, line), `Nothing in the project imports or links ${name}, so this rule doesn't apply anywhere`);
      continue;
    }
    if (!seen.has(file))
      continue;
    for (const rule2 of within) {
      const missing = selectorList(rule2).map((selector) => classesIn(selector).find((one) => !isUsed(one, file)));
      if (missing.length && missing.every(Boolean)) {
        unused.set(unusedKey(file, line), `Nothing in the project uses \`.${missing[0]}\`, so this rule doesn't apply anywhere`);
        break;
      }
    }
  }
  return unused;
}

// packages/core/dist/reach.js
var import_node_fs6 = require("node:fs");
var import_node_module = require("node:module");
var import_node_path12 = require("node:path");
var PAGES = /* @__PURE__ */ new Set([".html", ".htm", ".njk", ".hbs", ".handlebars", ".ejs", ".jinja", ".jinja2", ".j2", ".twig", ".liquid", ".mustache", ".mjml"]);
var SCRIPTS = /* @__PURE__ */ new Set([".tsx", ".jsx", ".ts", ".js", ".mjs", ".cjs"]);
var EMAIL_LIBRARY = /\bfrom\s*['"](?:@react-email\/[\w-]+|react-email|jsx-email|@jsx-email\/[\w-]+|(?:@[\w-]+\/)?mjml-react)['"]|\brequire\(\s*['"](?:@react-email\/[\w-]+|jsx-email|(?:@[\w-]+\/)?mjml-react)['"]/;
var EMAIL = /(?:^|[/\\._-])e-?mails?(?=$|[/\\._-])|(?:^|[/\\._-])mails?(?=$|[/\\._-])/i;
function outsideReach(file, text2) {
  const extension = (0, import_node_path12.extname)(file).toLowerCase();
  if (SCRIPTS.has(extension)) {
    return EMAIL_LIBRARY.test(text2) ? "This is an email template, and mail clients don't read custom properties, so no token can be used here" : void 0;
  }
  if (!PAGES.has(extension))
    return void 0;
  const path = file.slice(0, file.length - extension.length).split(/[/\\]/).slice(-2).join("/");
  if (extension === ".mjml" || /<mj-(?:body|section)\b/.test(text2) || EMAIL.test(path)) {
    return "This is an email template, and mail clients don't read custom properties, so no token can be used here";
  }
  const page = /<!doctype html|<html[\s>]/i.test(text2);
  const loads = /<link\b[^>]*\bstylesheet\b|@import\b|\{%-?\s*(?:extends|include)\b|\{\{>/i.test(text2);
  if (!page || loads)
    return void 0;
  if (!text2.includes("var(--")) {
    return "This page loads no stylesheet and uses no custom property, so the system's tokens don't reach it";
  }
  if (ownPropertiesOnly(text2)) {
    return "This page loads no stylesheet and declares every custom property it uses, so the system's tokens don't reach it";
  }
  return void 0;
}
function ownPropertiesOnly(text2) {
  if (/\.setProperty\s*\(\s*['"`]--/.test(text2))
    return false;
  const declared = new Set([...text2.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
  const used = [...text2.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]);
  return used.length > 0 && used.every((name) => declared.has(name));
}
function unreached(files) {
  const found = /* @__PURE__ */ new Map();
  for (const file of new Set(files)) {
    const extension = (0, import_node_path12.extname)(file).toLowerCase();
    if (!PAGES.has(extension) && !SCRIPTS.has(extension))
      continue;
    let text2;
    try {
      text2 = (0, import_node_fs6.readFileSync)(file, "utf8");
    } catch {
      continue;
    }
    const why = outsideReach(file, text2);
    if (why)
      found.set(file, why);
  }
  return found;
}
var ROUTE_WHY = "This is in a Next.js route whose layouts never load the system's stylesheet, so its tokens don't reach it";
var GLOBAL_ERROR_WHY = "This is Next.js's global error page, which takes the root layout's place and loads none of the system's stylesheet, so its tokens don't reach it";
var isGlobalError = (file, app) => (0, import_node_path12.dirname)(file) === app.dir && /^global-error\.[cm]?[jt]sx?$/.test((0, import_node_path12.basename)(file));
var CODE_FILES = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs", ".mts", ".cts"];
var STYLE_FILES = [".css", ".scss", ".sass", ".less", ".pcss"];
var WRAPPERS = ["layout", "template"];
var MAX_FOLLOWED = 4e3;
var isStylesheet = (path) => STYLE_FILES.includes((0, import_node_path12.extname)(path).toLowerCase());
var packageName = (specifier) => specifier.split("/").slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
function readJson(path) {
  try {
    const text2 = (0, import_node_fs6.readFileSync)(path, "utf8");
    const plain3 = text2.replace(/("(?:[^"\\]|\\.)*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (match, string) => string ?? "");
    return JSON.parse(plain3.replace(/,(\s*[}\]])/g, "$1"));
  } catch {
    return void 0;
  }
}
function appOf(file, apps) {
  const parts = (0, import_node_path12.resolve)(file).split(/[/\\]/);
  for (let index = parts.length - 2; index > 0; index--) {
    if (parts[index] !== "app")
      continue;
    const dir = parts.slice(0, index + 1).join(import_node_path12.sep);
    if (!apps.has(dir))
      apps.set(dir, readApp(dir, parts.slice(0, parts[index - 1] === "src" ? index - 1 : index).join(import_node_path12.sep)));
    if (apps.get(dir))
      return apps.get(dir);
  }
  return void 0;
}
function readApp(dir, pkg) {
  const manifest2 = readJson((0, import_node_path12.join)(pkg, "package.json"));
  if (!manifest2)
    return void 0;
  const depends = ["dependencies", "devDependencies"].some((field) => !!manifest2[field]?.next);
  if (!depends)
    return void 0;
  const aliases = [];
  const config = readJson((0, import_node_path12.join)(pkg, "tsconfig.json")) ?? readJson((0, import_node_path12.join)(pkg, "jsconfig.json"));
  const options = config?.compilerOptions ?? {};
  const base = (0, import_node_path12.resolve)(pkg, options.baseUrl ?? ".");
  for (const [pattern, targets] of Object.entries(options.paths ?? {})) {
    const [prefix, suffix = ""] = pattern.split("*");
    aliases.push({ prefix, suffix, targets: targets.map((target) => (0, import_node_path12.resolve)(base, target)) });
  }
  if (options.baseUrl)
    aliases.push({ prefix: "", suffix: "", targets: [(0, import_node_path12.join)(base, "*")] });
  return { dir, pkg, aliases };
}
function fileAt(path) {
  const name = (0, import_node_path12.basename)(path);
  const candidates = [path, ...[...CODE_FILES, ...STYLE_FILES].map((extension) => path + extension), (0, import_node_path12.join)((0, import_node_path12.dirname)(path), `_${name}.scss`), (0, import_node_path12.join)((0, import_node_path12.dirname)(path), `_${name}`)];
  candidates.push(...[...CODE_FILES, ".scss", ".css"].flatMap((extension) => [(0, import_node_path12.join)(path, `index${extension}`), (0, import_node_path12.join)(path, `_index${extension}`)]));
  const found = candidates.find((candidate) => {
    try {
      return (0, import_node_fs6.statSync)(candidate).isFile();
    } catch {
      return false;
    }
  });
  return found && (0, import_node_path12.resolve)(found);
}
function importsOf(file, text2) {
  if (isStylesheet(file)) {
    return [...text2.matchAll(/@(?:import|use|forward)\s+(?:url\(\s*)?['"]([^'"]+)['"]/g)].map((match) => match[1]);
  }
  const plain3 = text2.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1");
  const found = [];
  for (const [, type, specifier] of plain3.matchAll(/\b(?:import|export)\s+(type\s+)?(?:[^'"`;]*?\s+from\s+)?['"]([^'"\n]+)['"]/g))
    if (!type)
      found.push(specifier);
  for (const [, specifier] of plain3.matchAll(/\b(?:require|import)\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g))
    found.push(specifier);
  return found;
}
function follow(specifier, from, app) {
  let spec = specifier.replace(/[?#].*$/, "");
  if (/^(?:node|sass|data|https?|virtual|bun):/.test(spec) || import_node_module.builtinModules.includes(spec))
    return void 0;
  if (spec.startsWith(".") || spec.startsWith("/")) {
    const file = fileAt((0, import_node_path12.resolve)((0, import_node_path12.dirname)(from), spec));
    return file ? { file } : { unknown: true };
  }
  if (spec.startsWith("~"))
    spec = spec.slice(1);
  const beside = isStylesheet(from) ? fileAt((0, import_node_path12.resolve)((0, import_node_path12.dirname)(from), spec)) : void 0;
  if (beside)
    return { file: beside };
  for (const { prefix, suffix, targets } of app.aliases) {
    if (!spec.startsWith(prefix) || !spec.endsWith(suffix) || !prefix && !suffix && spec.includes("*"))
      continue;
    const middle = spec.slice(prefix.length, spec.length - suffix.length);
    for (const target of targets) {
      const file = fileAt(target.replace("*", middle));
      if (file)
        return { file };
    }
  }
  const name = packageName(spec);
  for (let dir = (0, import_node_path12.dirname)(from); ; dir = (0, import_node_path12.dirname)(dir)) {
    const path = (0, import_node_path12.join)(dir, "node_modules", name);
    try {
      if ((0, import_node_fs6.lstatSync)(path).isSymbolicLink())
        return { unknown: true };
      return { package: spec };
    } catch {
    }
    if ((0, import_node_path12.dirname)(dir) === dir)
      return { unknown: true };
  }
}
function loadsSystem(entry, app, system, memo) {
  if (memo.has(entry))
    return memo.get(entry);
  const seen = /* @__PURE__ */ new Set();
  const queue = [entry];
  let loads = false;
  while (queue.length && !loads) {
    const file = queue.pop();
    if (seen.has(file))
      continue;
    seen.add(file);
    if (system.files.has(file) || seen.size > MAX_FOLLOWED) {
      loads = true;
      break;
    }
    const extension = (0, import_node_path12.extname)(file).toLowerCase();
    if (!CODE_FILES.includes(extension) && !isStylesheet(file))
      continue;
    let text2;
    try {
      text2 = (0, import_node_fs6.readFileSync)(file, "utf8");
    } catch {
      loads = true;
      break;
    }
    for (const specifier of importsOf(file, text2)) {
      const target = follow(specifier, file, app);
      if (!target)
        continue;
      if ("unknown" in target)
        loads = true;
      else if ("package" in target)
        loads ||= system.packages.has(packageName(target.package)) && isStylesheet(target.package);
      else
        queue.push(target.file);
      if (loads)
        break;
    }
  }
  memo.set(entry, loads);
  return loads;
}
function importersIn(app) {
  const importers = /* @__PURE__ */ new Map();
  const walk = (dir) => {
    for (const entry of (0, import_node_fs6.readdirSync)(dir, { withFileTypes: true })) {
      const path = (0, import_node_path12.join)(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules")
          walk(path);
        continue;
      }
      if (!CODE_FILES.includes((0, import_node_path12.extname)(entry.name).toLowerCase()))
        continue;
      let text2;
      try {
        text2 = (0, import_node_fs6.readFileSync)(path, "utf8");
      } catch {
        continue;
      }
      for (const specifier of importsOf(path, text2)) {
        const target = follow(specifier, path, app);
        if (!target || !("file" in target))
          continue;
        if (!importers.has(target.file))
          importers.set(target.file, /* @__PURE__ */ new Set());
        importers.get(target.file).add(path);
      }
    }
  };
  walk(app.dir);
  return importers;
}
function wrappersOf(file, app) {
  const found = [];
  for (let dir = (0, import_node_path12.dirname)(file); ; dir = (0, import_node_path12.dirname)(dir)) {
    for (const name of WRAPPERS) {
      const wrapper = fileAt((0, import_node_path12.join)(dir, name));
      if (wrapper && CODE_FILES.includes((0, import_node_path12.extname)(wrapper)))
        found.push(wrapper);
    }
    if (dir === app.dir || (0, import_node_path12.dirname)(dir) === dir)
      return found;
  }
}
function outsideRoutes(files, css) {
  const found = /* @__PURE__ */ new Map();
  const system = { files: /* @__PURE__ */ new Set(), packages: /* @__PURE__ */ new Set() };
  for (const file of css) {
    const path = (0, import_node_path12.resolve)(file);
    system.files.add(path);
    const inside = path.split(/[/\\]node_modules[/\\]/)[1];
    if (inside)
      system.packages.add(packageName(inside.replaceAll("\\", "/")));
  }
  if (system.files.size === 0)
    return found;
  const apps = /* @__PURE__ */ new Map();
  const importers = /* @__PURE__ */ new Map();
  const memo = /* @__PURE__ */ new Map();
  for (const file of new Set([...files].map((one) => (0, import_node_path12.resolve)(one)))) {
    const app = appOf(file, apps);
    if (!app || !fileAt(file))
      continue;
    if (!importers.has(app))
      importers.set(app, importersIn(app));
    const by = importers.get(app);
    const users = /* @__PURE__ */ new Set([file]);
    for (const user of users)
      for (const next of by.get(user) ?? [])
        users.add(next);
    const wraps = (user) => isGlobalError(user, app) ? [] : wrappersOf(user, app);
    const entries = new Set([...users].flatMap((user) => [user, ...wraps(user)]));
    const global = [...users].some((user) => isGlobalError(user, app));
    if (wrappersOf(file, app).length === 0 && !global)
      continue;
    if (![...entries].some((entry) => loadsSystem(entry, app, system, memo)))
      found.set(file, global ? GLOBAL_ERROR_WHY : ROUTE_WHY);
  }
  return found;
}

// packages/core/dist/render.js
var import_node_fs7 = require("node:fs");
var import_node_path13 = require("node:path");
var WHY = "Nothing the app's page loads imports this file, so it never renders: if it's left over, delete it instead";
var LOADS_BY_PLACE = /^(?:next|gatsby|astro|nuxt|vike|waku|vitepress|vite-plugin-ssr|@remix-run\/.+|@react-router\/dev|@tanstack\/(?:react-)?(?:start|router-plugin|router-vite-plugin|router-cli)|vite-plugin-pages|vite-plugin-react-pages|@generouted\/.+|unplugin-auto-import|unplugin-vue-components|@docusaurus\/core|@crxjs\/vite-plugin|wxt|plasmo|expo-router|@angular\/core)$/;
var RENDERERS = ["react", "preact", "react-dom"];
var SERVED = /* @__PURE__ */ new Set(["public", "static"]);
var SKIPPED3 = /* @__PURE__ */ new Set(["node_modules", ".git", "dist", "build", "out", "coverage", ".next", ".turbo", ".cache", "release", "target", "public", "static"]);
var STORY = /\.stories\.[cm]?[jt]sx?$|\.story\.[cm]?[jt]sx?$/;
var MAX_FOLLOWED2 = 2e4;
function unrendered(files) {
  const found = /* @__PURE__ */ new Map();
  const reached = /* @__PURE__ */ new Map();
  for (const file of new Set([...files].map((one) => (0, import_node_path13.resolve)(one)))) {
    if (/[\\/]node_modules[\\/]/.test(file))
      continue;
    const extension = (0, import_node_path13.extname)(file).toLowerCase();
    if (!CODE_FILES.includes(extension) && !STYLE_FILES.includes(extension))
      continue;
    const pkg = packageOf(file);
    if (!pkg)
      continue;
    if ((0, import_node_path13.relative)(pkg, file).split(/[\\/]/).some((part) => SERVED.has(part)))
      continue;
    if (!reached.has(pkg))
      reached.set(pkg, reachedIn(pkg));
    const rendered = reached.get(pkg);
    if (rendered && !rendered.has(file))
      found.set(file, WHY);
  }
  return found;
}
function packageOf(file) {
  for (let dir = (0, import_node_path13.dirname)(file); ; dir = (0, import_node_path13.dirname)(dir)) {
    try {
      if ((0, import_node_fs7.statSync)((0, import_node_path13.join)(dir, "package.json")).isFile())
        return dir;
    } catch {
    }
    if ((0, import_node_path13.dirname)(dir) === dir)
      return void 0;
  }
}
function reachedIn(pkg) {
  const bundle = bundleOf(pkg);
  if (!bundle)
    return void 0;
  const { entries, all } = entriesOf(pkg, bundle);
  if (!entries.length)
    return void 0;
  const seen = /* @__PURE__ */ new Set();
  const queue = [...entries];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file))
      continue;
    seen.add(file);
    if (seen.size > MAX_FOLLOWED2)
      return void 0;
    const extension = (0, import_node_path13.extname)(file).toLowerCase();
    const isHtml = extension === ".html";
    if (!CODE_FILES.includes(extension) && !isStylesheet(file) && !isHtml && extension !== ".mdx")
      continue;
    let text2;
    try {
      text2 = (0, import_node_fs7.readFileSync)(file, "utf8");
    } catch {
      return void 0;
    }
    if (isHtml)
      queue.push(...htmlLinks(file, text2, pkg));
    if (!isStylesheet(file)) {
      const loose = looseLoads(file, text2, all);
      if (loose === void 0)
        return void 0;
      queue.push(...loose);
    }
    for (const specifier of importsOf(file, text2)) {
      const target = followIn(specifier, file, bundle);
      if (!target)
        continue;
      if ("unknown" in target)
        return void 0;
      if ("package" in target)
        continue;
      if (/\?raw\b/.test(specifier) && !isStylesheet(target.file))
        continue;
      queue.push(target.file);
    }
  }
  return seen;
}
function bundleOf(pkg) {
  const deps = /* @__PURE__ */ new Map();
  for (let dir = pkg; ; dir = (0, import_node_path13.dirname)(dir)) {
    const manifest2 = readJson((0, import_node_path13.join)(dir, "package.json"));
    for (const field of ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"]) {
      for (const [name, version] of Object.entries(manifest2?.[field] ?? {}))
        if (!deps.has(name))
          deps.set(name, String(version));
    }
    if ((0, import_node_path13.dirname)(dir) === dir)
      break;
  }
  if (!RENDERERS.some((name) => deps.has(name)))
    return void 0;
  if ([...deps.keys()].some((name) => LOADS_BY_PLACE.test(name)))
    return void 0;
  return { dir: pkg, pkg, aliases: aliasesOf(pkg), deps };
}
function aliasesOf(pkg) {
  const aliases = [];
  const configs = /* @__PURE__ */ new Set();
  const readConfig = (path) => {
    if (configs.has(path))
      return;
    configs.add(path);
    const config = readJson(path);
    if (!config)
      return;
    const options = config.compilerOptions ?? {};
    const base = (0, import_node_path13.resolve)((0, import_node_path13.dirname)(path), options.baseUrl ?? ".");
    for (const [pattern, targets] of Object.entries(options.paths ?? {})) {
      const [prefix, suffix = ""] = pattern.split("*");
      aliases.push({ prefix, suffix, targets: targets.map((target) => (0, import_node_path13.resolve)(base, target)) });
    }
    if (options.baseUrl)
      aliases.push({ prefix: "", suffix: "", targets: [(0, import_node_path13.join)(base, "*")] });
    for (const reference of config.references ?? []) {
      if (!reference.path)
        continue;
      const target = (0, import_node_path13.resolve)((0, import_node_path13.dirname)(path), reference.path);
      readConfig(target.endsWith(".json") ? target : (0, import_node_path13.join)(target, "tsconfig.json"));
    }
    if (typeof config.extends === "string" && config.extends.startsWith("."))
      readConfig((0, import_node_path13.resolve)((0, import_node_path13.dirname)(path), config.extends));
  };
  for (const name of ["tsconfig.json", "tsconfig.app.json", "jsconfig.json"])
    readConfig((0, import_node_path13.join)(pkg, name));
  for (const name of listDir(pkg)) {
    if (!/^(?:vite|electron\.vite|vitest)\.config\.[cm]?[jt]s$/.test(name))
      continue;
    let text2;
    try {
      text2 = (0, import_node_fs7.readFileSync)((0, import_node_path13.join)(pkg, name), "utf8");
    } catch {
      continue;
    }
    const add = (key2, target2) => {
      const path = target2.startsWith("/") ? (0, import_node_path13.join)(pkg, target2) : (0, import_node_path13.resolve)(pkg, target2);
      aliases.push({ prefix: `${key2}/`, suffix: "", targets: [(0, import_node_path13.join)(path, "*")] });
    };
    const target = String.raw`(?:(?:path\.)?(?:resolve|join)\(\s*(?:__dirname\s*,\s*|process\.cwd\(\)\s*,\s*)?|fileURLToPath\(\s*new\s+URL\(\s*)?['"](\.{0,2}\/[^'"]*|[\w-]+)['"]`;
    const keyed = new RegExp(String.raw`['"]?([@~#$][\w@~#$/-]*|[\w-]+)['"]?\s*:\s*` + target, "g");
    const found = new RegExp(String.raw`find\s*:\s*['"]([^'"]+)['"]\s*,\s*replacement\s*:\s*` + target, "g");
    for (const match of text2.matchAll(keyed))
      add(match[1], match[2]);
    for (const match of text2.matchAll(found))
      add(match[1], match[2]);
  }
  return aliases;
}
function followIn(specifier, from, bundle) {
  if (/^(?:virtual:|~icons\/|\/@)/.test(specifier))
    return void 0;
  const path = specifier.replace(/[?#].*$/, "");
  if (path.startsWith("/")) {
    const file = fileAt((0, import_node_path13.join)(bundle.pkg, path));
    if (file)
      return { file };
  }
  if (path.startsWith(".") && /\.[cm]?jsx?$/.test(path) && !fileAt((0, import_node_path13.resolve)((0, import_node_path13.dirname)(from), path))) {
    const file = fileAt((0, import_node_path13.resolve)((0, import_node_path13.dirname)(from), path.replace(/\.([cm]?)js(x?)$/, ".$1ts$2"))) ?? fileAt((0, import_node_path13.resolve)((0, import_node_path13.dirname)(from), path.replace(/\.[cm]?jsx?$/, "")));
    if (file)
      return { file };
  }
  for (const { prefix, suffix, targets } of bundle.aliases) {
    if (!prefix.startsWith("~") || !path.startsWith(prefix) || !path.endsWith(suffix))
      continue;
    const middle = path.slice(prefix.length, path.length - suffix.length);
    for (const target2 of targets) {
      const file = fileAt(target2.replace("*", middle));
      if (file)
        return { file };
    }
  }
  const target = follow(specifier, from, bundle);
  if (!target || !("unknown" in target) || /^[./]/.test(specifier))
    return target;
  const version = bundle.deps.get(packageName(specifier.replace(/^~/, "")));
  if (version !== void 0 && !/^(?:file|link|portal):/.test(version))
    return { package: specifier };
  return target;
}
function entriesOf(pkg, bundle) {
  const all = [];
  const entries = [];
  let pages = 0;
  const walk = (dir) => {
    for (const name of listDir(dir)) {
      const path = (0, import_node_path13.join)(dir, name);
      let stat;
      try {
        stat = (0, import_node_fs7.statSync)(path);
      } catch {
        continue;
      }
      if (stat.isDirectory()) {
        if (!SKIPPED3.has(name) && !name.startsWith("."))
          walk(path);
        else if (name === ".storybook")
          walk(path);
        continue;
      }
      all.push(path);
      if ((0, import_node_path13.extname)(name).toLowerCase() === ".html") {
        let text2 = "";
        try {
          text2 = (0, import_node_fs7.readFileSync)(path, "utf8");
        } catch {
        }
        const links = htmlLinks(path, text2, pkg);
        if (links.some((link) => CODE_FILES.includes((0, import_node_path13.extname)(link).toLowerCase())) || /<script\b[^>]*type=["']module["'][^>]*>\s*\S/i.test(text2))
          pages++;
        entries.push(path);
      } else if (CODE_FILES.includes((0, import_node_path13.extname)(name).toLowerCase())) {
        if (STORY.test(name) || dir.endsWith(`${import_node_path13.sep}.storybook`))
          entries.push(path);
        else if (dir === pkg)
          entries.push(...namedIn(path, pkg));
      } else if (dir === pkg && (0, import_node_path13.extname)(name).toLowerCase() === ".json" && name !== "package-lock.json") {
        entries.push(...namedIn(path, pkg));
      }
    }
  };
  walk(pkg);
  if (!pages) {
    const index = bundle.deps.has("react-scripts") ? fileAt((0, import_node_path13.join)(pkg, "src", "index")) : void 0;
    if (!index)
      return { entries: [], all };
    entries.push(index);
  }
  return { entries, all };
}
function htmlLinks(file, text2, pkg) {
  const found = [];
  for (const [tag] of text2.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const link = /\b(?:src|href)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (!link || /^(?:[a-z]+:)?\/\//i.test(link) || /^(?:data|blob|mailto):/i.test(link))
      continue;
    if (/^<link\b/i.test(tag) && !/\brel\s*=\s*["'][^"']*\b(?:stylesheet|modulepreload)\b/i.test(tag))
      continue;
    const path = link.replace(/[?#].*$/, "");
    const candidates = path.startsWith("/") ? [(0, import_node_path13.join)((0, import_node_path13.dirname)(file), path), (0, import_node_path13.join)(pkg, path)] : [(0, import_node_path13.resolve)((0, import_node_path13.dirname)(file), path)];
    const target = candidates.map(fileAt).find(Boolean);
    if (target)
      found.push(target);
  }
  return found;
}
function looseLoads(file, text2, all) {
  const plain3 = text2.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/[^\n]*/g, "$1");
  const found = [];
  const under = (start) => {
    const dir = (0, import_node_path13.resolve)((0, import_node_path13.dirname)(file), start.includes("/") ? start.slice(0, start.lastIndexOf("/") + 1) : ".");
    found.push(...all.filter((path) => path.startsWith(dir + import_node_path13.sep)));
  };
  for (const [, , pattern] of plain3.matchAll(/import\.meta\.glob(?:Eager)?\s*(?:<[^>]*>)?\(\s*(?:\[\s*)?(['"`])([^'"`]+)\1/g)) {
    if (!pattern.startsWith("."))
      return void 0;
    under(pattern.split("*")[0]);
  }
  for (const [, , dir] of plain3.matchAll(/require\.context\(\s*(['"`])([^'"`]+)\1/g))
    under(`${dir}/`);
  for (const [, , path] of plain3.matchAll(/new\s+URL\(\s*(['"`])([^'"`$]+)\1\s*,\s*import\.meta\.url/g)) {
    const target = fileAt((0, import_node_path13.resolve)((0, import_node_path13.dirname)(file), path));
    if (target)
      found.push(target);
  }
  for (const [, whole] of plain3.matchAll(/(?<![\w.$])(?:import|require)\s*\(([^)]*)\)/g)) {
    const argument = whole.trim();
    if (/^(['"])[^'"]*\1$/.test(argument))
      continue;
    const fixed = /^`([^`$]*)`$/.exec(argument);
    if (fixed) {
      const target = fileAt((0, import_node_path13.resolve)((0, import_node_path13.dirname)(file), fixed[1]));
      if (target)
        found.push(target);
      continue;
    }
    const start = /^(?:`([^`$]*)\$\{|(['"])([^'"]*)\2\s*\+)/.exec(argument);
    if (!start)
      continue;
    const prefix = start[1] ?? start[3];
    const ending = /(\.\w+)['"`]?\s*$/.exec(argument)?.[1]?.toLowerCase();
    if (ending && !CODE_FILES.includes(ending) && !STYLE_FILES.includes(ending))
      continue;
    if (prefix.startsWith("."))
      under(prefix);
    else
      return void 0;
  }
  return found;
}
function namedIn(config, pkg) {
  let text2;
  try {
    text2 = (0, import_node_fs7.readFileSync)(config, "utf8");
  } catch {
    return [];
  }
  const found = [];
  for (const [, quoted] of text2.matchAll(/['"`]([^'"`\n$*]+)['"`]/g)) {
    for (const [path] of quoted.matchAll(/(?:\.{0,2}\/)?[\w@.-]+(?:\/[\w@.-]+)+|\.{0,2}\/?[\w@-]+\.\w+/g)) {
      const target = fileAt((0, import_node_path13.resolve)(pkg, path.startsWith("/") ? `.${path}` : path));
      if (target && !/[\\/]node_modules[\\/]/.test(target))
        found.push(target);
    }
  }
  return found;
}
function listDir(dir) {
  try {
    return (0, import_node_fs7.readdirSync)(dir);
  } catch {
    return [];
  }
}

// packages/core/dist/check.js
function check(config, options = {}) {
  forgetUsage();
  const layers = loadLayers(config);
  const report = runRules(config, layers);
  if (options.diff === void 0)
    return options.strict ? report : withoutMaybes(report);
  const diff = readDiff(config.root ?? process.cwd(), options.diff);
  let before;
  let baseUnreadable;
  try {
    const old = loadLayers(config, diff.view());
    const removed = diff.removedFrom(config.styles ?? []);
    before = { layers: old, findings: runRules(config, old, { view: diff.view(), removed }).findings, removed };
  } catch (error) {
    baseUnreadable = error instanceof Error ? error.message : String(error);
  }
  const changed = onlyChanged(report, diff, layers, before);
  const sources = [
    ...cssOf2(config),
    ...config.tokens ?? [],
    ...config.themes.flatMap((theme) => theme.tokens ?? []),
    ...config.styles ?? []
  ];
  changed.diff.untracked = invisibleTo(diff, sources);
  changed.diff.files = coveredBy(diff, sources);
  if (baseUnreadable)
    changed.diff.baseUnreadable = baseUnreadable;
  return changed;
}
function themeRules(layers, config) {
  const { findings, stats } = checkThemeStatic(layers, config);
  return { findings: [...findings, ...checkThemeCollapse(layers, config)], stats };
}
function withoutMaybes(report) {
  const findings = report.findings.filter(({ maybe }) => !maybe);
  const maybes = report.findings.length - findings.length;
  const { styles } = report.stats;
  return { ...report, findings, maybes, stats: { ...report.stats, styles: { ...styles, warnings: Math.max(0, styles.warnings - maybes) } } };
}
function runRules(config, layers, before) {
  const themes = config.themes.length > 1 ? themeRules(layers, config) : { findings: [], stats: { checked: 0, themeAware: 0, consistent: 0, restated: 0, allowed: 0 } };
  const twins = checkStaleTwins(layers, config, tokenRules(config));
  themes.findings.push(...twins);
  if (!config.styles?.length) {
    const stats2 = { checked: 0, errors: 0, warnings: 0, allowed: 0 };
    return { findings: themes.findings, stats: { ...themes.stats, styles: stats2 }, unreadable: [] };
  }
  const styles = projectStyles(config, before);
  styles.declarations = withoutTokens(styles.declarations, config);
  const result = checkStyles(styles, layers, config);
  const more = [...contrastOf(styles, layers, config, result.findings), ...checkInvalidColors(styles, layers, config)];
  const findings = [...result.findings, ...more];
  const stats = withMore(result.stats, more);
  setAside(findings, unusedStyles(styles.declarations, config.root ?? process.cwd(), cssOf2(config)), stats);
  const files = findings.map(({ file }) => file);
  setAsideUnreached(findings, new Map([...unrendered(files), ...outsideRoutes(files, cssOf2(config)), ...unreached(files)]), stats);
  return {
    findings: [...themes.findings, ...findings],
    stats: { ...themes.stats, styles: stats },
    unreadable: styles.unreadable
  };
}
function setAside(findings, unused, stats) {
  for (const finding of findings) {
    const why = unused.get(unusedKey(finding.file, finding.line));
    if (!why || finding.maybe)
      continue;
    if (finding.severity === "error") {
      stats.errors--;
      stats.warnings++;
    }
    finding.severity = "warning";
    finding.maybe = true;
    finding.message += ` ${why}: if it's left over, delete it instead.`;
  }
}
function setAsideUnreached(findings, unreached2, stats) {
  for (const finding of findings) {
    const why = unreached2.get(finding.file);
    if (!why || finding.maybe)
      continue;
    if (finding.severity === "error") {
      stats.errors--;
      stats.warnings++;
    }
    finding.severity = "warning";
    finding.maybe = true;
    finding.message += ` ${why}.`;
  }
}
function withoutTokens(declarations, config) {
  const defining = withImports(cssOf2(config));
  const themes = new Set(config.themes.flatMap(selectorsOf));
  const isToken = ({ property, file, selectors, onlyCustom }) => property.startsWith("--") && defining.has(file) && (onlyCustom || selectors.some((selector) => ROOT.test(selector) || themes.has(normalize(selector))));
  return declarations.filter((declaration) => !isToken(declaration));
}
function withMore(stats, more) {
  const errors = more.filter(({ severity }) => severity === "error").length;
  return { ...stats, checked: stats.checked + more.length, errors: stats.errors + errors, warnings: stats.warnings + more.length - errors };
}
function contrastOf(styles, layers, config, found) {
  const said = found.filter(({ message }) => message.includes("its contrast in"));
  return checkThemeContrast(styles, layers, config).filter(({ file, pairedWith }) => !said.some((one) => one.file === file && pairedWith.includes(one.value ?? "") && pairedWith.some((other) => one.message.includes(` ${other},`))));
}
var tokenRules = (config) => readStyles(cssOf2(config).filter((path) => path.endsWith(".css"))).declarations;
function projectStyles(config, before) {
  const paths = config.styles ?? [];
  const styles = readStyles(paths);
  const other = readStyles(config.reads ?? []);
  for (const name of other.declared)
    styles.declared.add(name);
  for (const prefix of other.prefixes)
    styles.prefixes.add(prefix);
  for (const prefix of other.readPrefixes)
    styles.readPrefixes.add(prefix);
  for (const name of other.optional)
    styles.optional.add(name);
  styles.scripts ||= other.scripts;
  styles.alongside = tokenRules(config);
  const css = [...cssOf2(config), ...paths.filter((path) => path.endsWith(".css"))];
  for (const name of declaredIn(css, before?.view))
    styles.declared.add(name);
  for (const name of before?.removed ?? [])
    styles.declared.add(name);
  styles.packaged = setByPackages(config.root ?? process.cwd(), unsetIn(styles), paths);
  return styles;
}
function unsetIn(styles) {
  const unset = /* @__PURE__ */ new Set();
  for (const { value } of styles.declarations) {
    for (const [, name] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (!styles.declared.has(name) && ![...styles.prefixes].some((prefix) => name.startsWith(prefix)))
        unset.add(name);
    }
  }
  return unset;
}
var cssOf2 = (config) => [
  ...config.css ?? [],
  ...config.themes.flatMap((theme) => theme.css ?? [])
];
function splitLightDark(layers, themes) {
  if (new Set(themes.map(isDark)).size < 2)
    return;
  const base = layers.get(themes[0].name);
  const written = [...base];
  for (const theme of themes) {
    const layer = layers.get(theme.name);
    for (const [name, declaration] of written)
      if (!layer.has(name) && hasLightDark(declaration.value))
        layer.set(name, declaration);
  }
  for (const theme of themes) {
    const layer = layers.get(theme.name);
    for (const [name, declaration] of layer) {
      if (hasLightDark(declaration.value)) {
        layer.set(name, { ...declaration, value: pickScheme(declaration.value, isDark(theme)) });
      }
    }
  }
}
function loadLayers(config, view = disk) {
  const layers = config.tokens?.length || config.themes.some((theme) => theme.tokens?.length) ? loadTokenLayers(config.tokens ?? [], config.themes, config.tokenPrefix, view) : new Map(config.themes.map((theme) => [theme.name, /* @__PURE__ */ new Map()]));
  const add = (found) => {
    for (const [theme, declarations] of found) {
      for (const [name, declaration] of declarations)
        layers.get(theme).set(name, declaration);
    }
  };
  add(loadThemeLayers(config.css ?? [], config.themes, view));
  for (const theme of config.themes) {
    if (theme.css?.length)
      add(loadThemeLayers(theme.css, [theme], view));
  }
  splitLightDark(layers, config.themes);
  for (const theme of config.themes) {
    if (layers.get(theme.name).size === 0) {
      throw new Error(`The "${theme.name}" theme declares nothing. Check its selector, media, css, valueAt or tokens in the config.`);
    }
  }
  return layers;
}
function loadConfig(path) {
  const absolute = (0, import_node_path14.resolve)(path);
  const raw = JSON.parse((0, import_node_fs8.readFileSync)(absolute, "utf8"));
  for (const key2 of ["css", "tokens", "styles", "reads"]) {
    if (raw[key2] !== void 0 && !Array.isArray(raw[key2])) {
      throw new Error(`${path}: "${key2}" must be a list of files.`);
    }
  }
  if (!raw.css?.length && !raw.tokens?.length && !raw.themes?.some?.((theme) => theme.tokens?.length || theme.css?.length)) {
    throw new Error(`${path}: list at least one file under "css" or "tokens".`);
  }
  if (!Array.isArray(raw.themes) || raw.themes.length === 0) {
    throw new Error(`${path}: "themes" needs at least the base theme.`);
  }
  if (raw.themes.length < 2 && !raw.styles?.length) {
    throw new Error(`${path}: with one theme there is only "styles" to check, and it lists none.`);
  }
  for (const entry of raw.allow ?? []) {
    const what = entry.name ?? entry.value ?? entry.file ?? entry.rule;
    if (!what)
      throw new Error(`${path}: an allow entry needs a name, rule, file or value.`);
    if (!entry.reason?.trim())
      throw new Error(`${path}: allow entry ${what} has no reason.`);
  }
  for (const pair of raw.pairs ?? []) {
    if (!pair.foreground || !pair.background) {
      throw new Error(`${path}: every "pairs" entry needs a foreground and a background.`);
    }
    if (pair.background.includes("*")) {
      throw new Error(`${path}: the pair background ${pair.background} must be one property, not a pattern.`);
    }
  }
  const files = (list2) => list2?.map((file) => (0, import_node_path14.resolve)((0, import_node_path14.dirname)(absolute), file));
  return {
    ...raw,
    css: files(raw.css),
    tokens: files(raw.tokens),
    styles: files(raw.styles),
    reads: files(raw.reads),
    root: (0, import_node_path14.dirname)(absolute),
    themes: raw.themes.map((theme) => ({ ...theme, css: files(theme.css), tokens: files(theme.tokens) }))
  };
}
function healthScore(report) {
  const { checked, themeAware, consistent, restated, allowed } = report.stats;
  const { styles } = report.stats;
  const total = checked + styles.checked;
  if (total === 0)
    return 100;
  const good = themeAware + consistent + restated + allowed + styles.checked - styles.errors;
  return Math.floor(good / total * 100);
}

// packages/action/src/base.ts
var import_node_child_process2 = require("node:child_process");
function chooseBase(given, event, directory) {
  if (given === "none") return void 0;
  if (given) return given;
  const resolves = (commit) => {
    try {
      const args = ["-C", directory, "rev-parse", "--verify", "--quiet", "--end-of-options", `${commit}^{commit}`];
      return (0, import_node_child_process2.execFileSync)("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      return void 0;
    }
  };
  if (event.baseRef) {
    const isMerge = /^refs\/pull\/\d+\/merge$/.test(event.ref) && resolves("HEAD") === event.sha;
    if (isMerge && resolves("HEAD^2") && resolves("HEAD^1")) return "HEAD^1";
    const branch = `origin/${event.baseRef}`;
    if (resolves(branch)) return branch;
    const sha = event.payload.pull_request?.base?.sha;
    if (sha && resolves(sha)) return sha;
    throw new Error(
      `The base of this pull request, ${event.baseRef}, isn't in this checkout. Give actions/checkout "fetch-depth: 2", or 0 for the whole history.`
    );
  }
  const before = event.payload.merge_group?.base_sha ?? event.payload.before;
  return before && resolves(before) ? before : void 0;
}

// packages/action/src/commands.ts
var escapeData = (text2) => text2.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
var escapeProperty = (text2) => escapeData(text2).replace(/:/g, "%3A").replace(/,/g, "%2C");
function annotation(level, message, place = {}) {
  const properties = Object.entries(place).filter(([, value]) => value !== void 0).map(([name, value]) => `${name}=${escapeProperty(String(value))}`).join(",");
  return `::${level}${properties ? ` ${properties}` : ""}::${escapeData(message)}`;
}
function cell(text2) {
  return text2.replace(/\s+/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\\`*_{}[\]()#+!|~@]/g, (character) => `&#${character.charCodeAt(0)};`);
}

// packages/action/src/run.ts
var ANNOTATIONS = 10;
var ROWS = 100;
var input = (env, name, fallback = "") => env[`INPUT_${name.toUpperCase()}`]?.trim() || fallback;
function readEvent(env) {
  let payload = {};
  try {
    if (env.GITHUB_EVENT_PATH) payload = JSON.parse((0, import_node_fs9.readFileSync)(env.GITHUB_EVENT_PATH, "utf8"));
  } catch {
  }
  return {
    name: env.GITHUB_EVENT_NAME ?? "",
    sha: env.GITHUB_SHA ?? "",
    ref: env.GITHUB_REF ?? "",
    baseRef: env.GITHUB_BASE_REF ?? "",
    payload
  };
}
var plural = (total, noun) => `${total} ${noun}${total === 1 ? "" : "s"}`;
var real2 = (path) => {
  try {
    return (0, import_node_fs9.realpathSync)(path);
  } catch {
    return path;
  }
};
function summary(report, pathOf, headline) {
  const lines = [`### Offplumb`, "", headline, ""];
  if (report.findings.length) {
    lines.push("| | Where | What | Why |", "| --- | --- | --- | --- |");
    for (const finding of report.findings.slice(0, ROWS)) {
      const what = finding.value === void 0 ? finding.property : `${finding.property}: ${finding.value}`;
      const because = finding.because ? ` This line didn't change; ${finding.because.join(", ") || "a token it rests on"} did.` : "";
      const where = `${pathOf(finding.file)}:${finding.line}`;
      lines.push(
        `| ${finding.severity === "error" ? "Error" : "Warning"} | ${cell(where)} | ${cell(what)} | ${cell(finding.message + because)} |`
      );
    }
    if (report.findings.length > ROWS) lines.push("", `And ${report.findings.length - ROWS} more.`);
    lines.push("");
  }
  return lines.join("\n");
}
function run(env, print) {
  const workspace = real2(env.GITHUB_WORKSPACE || process.cwd());
  const directory = (0, import_node_path15.resolve)(workspace, input(env, "working-directory", "."));
  const failOn = input(env, "fail-on", "error");
  if (!["error", "warning", "never"].includes(failOn)) {
    print(annotation("error", `fail-on is "${failOn}". It can be error, warning or never.`));
    return 1;
  }
  let report;
  let base;
  try {
    const config = loadConfig((0, import_node_path15.resolve)(directory, input(env, "config", "offplumb.config.json")));
    base = chooseBase(input(env, "base"), readEvent(env), config.root);
    report = check(config, { diff: base });
  } catch (error) {
    print(annotation("error", error instanceof Error ? error.message : String(error), { title: "Offplumb" }));
    return 1;
  }
  const order = { error: 0, warning: 1 };
  report.findings.sort((a, b) => order[a.severity] - order[b.severity]);
  const errors = report.findings.filter((finding) => finding.severity === "error");
  const warnings = report.findings.filter((finding) => finding.severity === "warning");
  const inside = (file) => {
    const path = (0, import_node_path15.relative)(workspace, file);
    return path && !path.startsWith("..") && !(0, import_node_path15.isAbsolute)(path) ? path.split(import_node_path15.sep).join("/") : void 0;
  };
  const pathOf = (file) => inside(file) ?? file;
  const annotate = (findings) => {
    for (const { severity, rule: rule2, message, file, line, endLine, because } of findings.slice(0, ANNOTATIONS)) {
      const cause = because ? ` (${because.join(", ") || "a token it rests on"} changed.)` : "";
      const place = inside(file);
      print(
        annotation(severity, message + cause, {
          ...place ? { file: place, line, endLine: endLine > line ? endLine : void 0 } : {},
          title: `Offplumb: ${rule2}`
        })
      );
    }
    if (findings.length > ANNOTATIONS) {
      print(`${findings.length - ANNOTATIONS} more ${findings[0].severity}s are in the job summary.`);
    }
  };
  annotate(errors);
  annotate(warnings);
  const notes = [
    ...report.unreadable.map(({ file, line, reason }) => `Not read: ${pathOf(file)}:${line} (${reason})`),
    ...(report.diff?.untracked ?? []).map(
      (file) => `Git doesn't track ${pathOf(file)}, so changes to it can't be seen. List its source.`
    ),
    ...report.diff?.baseUnreadable ? [`The tokens at the base couldn't be read, so only changed lines were checked: ${report.diff.baseUnreadable}`] : []
  ];
  for (const note of notes.slice(0, ANNOTATIONS)) print(annotation("notice", note, { title: "Offplumb" }));
  const scope = report.diff ? ` in this change. ${plural(report.diff.elsewhere, "other finding")} not from it.` : `. Health ${healthScore(report)}/100.`;
  const headline = `${plural(errors.length, "error")} and ${plural(warnings.length, "warning")}${scope}`;
  print(headline);
  if (env.GITHUB_STEP_SUMMARY) {
    const extra = notes.length ? `${notes.map((note) => `- ${cell(note)}`).join("\n")}
` : "";
    (0, import_node_fs9.appendFileSync)(env.GITHUB_STEP_SUMMARY, `${summary(report, pathOf, headline)}${extra}
`);
  }
  if (env.GITHUB_OUTPUT) {
    const json = JSON.stringify({ ...report, health: healthScore(report) });
    const mark = (0, import_node_crypto2.randomUUID)();
    const limit = 9e5;
    (0, import_node_fs9.appendFileSync)(
      env.GITHUB_OUTPUT,
      `errors=${errors.length}
warnings=${warnings.length}
` + (json.length < limit ? `report<<${mark}
${json}
${mark}
` : "")
    );
  }
  if (failOn === "never") return 0;
  return errors.length || failOn === "warning" && warnings.length ? 1 : 0;
}

// packages/action/src/main.ts
process.exitCode = run(process.env, (line) => console.log(line));
