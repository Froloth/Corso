import { installIntlPolyfills } from "./intl-polyfill";

installIntlPolyfills(() => require("../desktop/src/NativeCorsoDesktop").default.timezone());
