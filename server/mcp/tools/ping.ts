import { defineMcpTool } from '@nuxtjs/mcp-toolkit/server'

export default defineMcpTool({
  description: 'Answers pong',
  handler: () => 'pong'
})
