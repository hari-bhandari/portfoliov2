const profile = require("./src/content/profile.json")

module.exports = {
  siteMetadata: {
    title: "Hari Bhandari",
    titleTemplate: "%s · Hari Bhandari",
    description: profile.description,
    siteUrl: "https://haribhandari.me",
    image: "/og.png",
  },
  trailingSlash: "always",
  plugins: [
    "gatsby-plugin-styled-components",
    "gatsby-plugin-image",
    "gatsby-plugin-sharp",
    {
      // Each URL carries the date the content last changed; the default changefreq and priority are dropped.
      resolve: "gatsby-plugin-sitemap",
      options: {
        serialize: ({ path }) => ({ url: path, lastmod: require("./src/content/log.json").updated }),
      },
    },
    {
      resolve: "gatsby-plugin-manifest",
      options: {
        name: "Hari Bhandari",
        short_name: "Hari Bhandari",
        start_url: "/",
        background_color: "#ffffff",
        theme_color: "#ffffff",
        // Seo.js sets a theme colour per colour scheme; a second fixed one would override the dark value.
        theme_color_in_head: false,
        display: "minimal-ui",
        icon: "src/images/icon.png",
      },
    },
  ],
}
