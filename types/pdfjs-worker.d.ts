declare module 'pdfjs-dist/build/pdf.worker?url' {
  const src: string;
  export default src;
}

declare module 'pdfjs-dist/build/pdf.worker.min?url' {
  const src: string;
  export default src;
}

declare module 'pdfjs-dist/build/pdf.worker.min.mjs?url' {
  const src: string;
  export default src;
}

declare module 'pdfjs-dist/build/pdf.worker.mjs?url' {
  const src: string;
  export default src;
}

declare module '*.mjs?url' {
  const src: string;
  export default src;
}

declare module 'pdfjs-dist/build/pdf.mjs' {
  export * from 'pdfjs-dist';
}
