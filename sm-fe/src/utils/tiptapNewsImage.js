import { Node, mergeAttributes } from "@tiptap/core";

const NewsImage = Node.create({
  name: "newsImage",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: "" },
      caption: { default: "" },
      credit: { default: "" },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure[data-news-image]",
        getAttrs: (el) => {
          const img = el.querySelector("img");
          const cap = el.querySelector("figcaption");
          return {
            src: img?.getAttribute("src") || null,
            alt: img?.getAttribute("alt") || "",
            caption: el.getAttribute("data-caption") || cap?.textContent || "",
            credit: el.getAttribute("data-credit") || "",
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { src, alt, caption, credit } = HTMLAttributes;
    const captionLine = [caption, credit].filter(Boolean).join(" — ");

    const children = [
      ["img", { src, alt: alt || caption || "Ảnh minh họa bài viết" }],
    ];

    if (captionLine) {
      children.push(["figcaption", {}, captionLine]);
    }

    return [
      "figure",
      mergeAttributes({
        "data-news-image": "true",
        "data-caption": caption || "",
        "data-credit": credit || "",
        class: "cms-figure",
      }),
      ...children,
    ];
  },

  addCommands() {
    return {
      insertNewsImage:
        (attrs) =>
        ({ commands }) =>
          commands.insertContent([
            { type: this.name, attrs },
            { type: "paragraph" },
          ]),
    };
  },
});

export default NewsImage;
