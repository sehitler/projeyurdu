export default [{
  files: ['**/*.js'],
  languageOptions: {
    ecmaVersion: 2021,
    sourceType: 'script',
    globals: {
      window:'readonly', document:'readonly', localStorage:'readonly', sessionStorage:'readonly', location:'readonly', URLSearchParams:'readonly', console:'readonly', alert:'readonly', confirm:'readonly', Blob:'readonly', URL:'readonly', setTimeout:'readonly', clearTimeout:'readonly', MutationObserver:'readonly', Event:'readonly', navigator:'readonly', encodeURIComponent:'readonly', structuredClone:'readonly', prompt:'readonly', crypto:'readonly', FileReader:'readonly'
    }
  },
  rules: {
    'no-undef':'error',
    'no-redeclare':'error',
    'no-unreachable':'error',
    'no-unused-vars':'warn'
  }
}];
