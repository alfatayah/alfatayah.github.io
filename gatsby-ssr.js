/**
 * Gatsby's server rendering APIs.
 *
 * See: https://www.gatsbyjs.com/docs/ssr-apis/
 */
const React = require("react")

const FONT =
  "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"

// The font stylesheet must not hold back the first paint: as a plain <link>, a
// slow Google Fonts answer left the whole page blank. It is added as a print
// stylesheet, which no browser waits for, and switched on once it has arrived;
// until then the text shows in the system font.
exports.onRenderBody = ({ setHeadComponents }) => {
  setHeadComponents([
    <script
      key="inter"
      dangerouslySetInnerHTML={{
        __html: `var l=document.createElement("link");l.rel="stylesheet";l.media="print";l.onload=function(){l.media="all"};l.href=${JSON.stringify(
          FONT
        )};document.head.appendChild(l)`,
      }}
    />,
    <noscript key="inter-noscript">
      <link rel="stylesheet" href={FONT} />
    </noscript>,
  ])
}
