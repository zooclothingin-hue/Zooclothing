module.exports = {
 content:["./components/**/*.tsx","!./components/ui/product-rail*.tsx","./size-guide.tsx"],
 important:"#size-chart",
 corePlugins:{preflight:false},
 theme:{extend:{colors:{background:"#fff",muted:{DEFAULT:"#e5e9d8",foreground:"#505747"}}}}
}
