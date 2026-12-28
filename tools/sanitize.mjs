import sanitize from 'sanitize-html'

// Apply after all Markdown and link transformations.
export function clean(html){
  return sanitize(html,{
    allowedTags:[...sanitize.defaults.allowedTags,'img','details','summary'],
    allowedAttributes:{
      a:['href','title'], img:['src','width','height','alt','align'],
      section:['id'], br:['clear'], span:['class'], h2:['id'], h3:['id']
    },
    allowedSchemes:['https','http'],
    allowProtocolRelative:false,
    exclusiveFilter:({tag,attribs})=>tag==='img'&&!/^assets\/[\w.-]+\.(gif|png|jpe?g)$/i.test(attribs.src||'')
  })
}
