# 后续完整实现清单

1. 使用 PostgreSQL/Supabase 保存 rooms、players、hands、actions、chip_requests、settlements、room_events。
2. 玩家匿名入房：房间码 + 服务端签发的随机 player session token；荷官使用独立 host token。
3. 所有筹码变动必须在服务端事务中完成，使用幂等 request_id 防止重复下注/重复审批。
4. 使用 WebSocket / Supabase Realtime 广播权威房间状态。
5. 服务端实现德州扑克状态机：Pre-flop、Flop、Turn、River、Showdown。
6. 正确实现 call amount、raise-to、minimum raise、短码 all-in、side pots、split pots。
7. 荷官审批筹码时记录申请、审批人、金额、时间和状态。
8. 关闭房间必须由服务端设置 CLOSED，并拒绝后续写操作；未结束手牌需明确取消/结算策略。
9. 加入重连恢复、操作日志、审计和并发控制。
10. 用多个浏览器会话完成验收，不可只做单浏览器点击测试。
