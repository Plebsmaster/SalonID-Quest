function removeUrlPlaceholders() {
  return function(css) {
    css.walkDecls(function(decl) {
      if (decl.value && decl.value.includes('url(...)')) {
        decl.remove();
      }
    });
  };
}

removeUrlPlaceholders.postcss = true;
module.exports = removeUrlPlaceholders;
