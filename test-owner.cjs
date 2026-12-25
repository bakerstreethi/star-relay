// Use a synthetic identity in the compiled worker, never a real account.
const source=require('fs').readFileSync('dist/server/index.js','utf8')
const owner='host@example.invalid'
const mock=source.replace(/===('[a-f0-9]{64}')/,"==='"+require('crypto').createHash('sha256').update(owner).digest('hex')+"'").replace("export default {async fetch","return {async fetch")
const worker=Function(mock)()
module.exports={fetch(req,env){req.headers.set('oai-authenticated-user-email',owner);return worker.fetch(req,env)}}
