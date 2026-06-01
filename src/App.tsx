import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowRight, BarChart3, BellRing, BriefcaseBusiness, ChevronRight, Flame, Heart, MessageCircle, RotateCcw, Smartphone, Sparkles, Star, TrendingUp, Users } from 'lucide-react'

type StatKey = 'fans' | 'cpFans' | 'soloFans' | 'revenue' | 'heat' | 'risk' | 'intimacy' | 'sincerity' | 'contract' | 'clarity' | 'pressure'
type Stats = Record<StatKey, number>
type Delta = Partial<Stats>
type Page = 'start' | 'game' | 'social' | 'ending'
type Romance = '营业对象' | '圈外恋人' | '对家艺人' | '前任' | '工作人员' | null
type Option = { text: string; tag: string; delta: Delta; result: string; hot: string; romance?: Romance; unlink?: boolean; exposed?: boolean }
type Scene = { id: number; level: number; title: string; location: string; text: string; options: Option[] }
type Moment = { title: string; hot: string; delta: Delta; tag?: string; source?: string }
type Ending = { title: string; copy: string; tone: string }

const initialStats: Stats = { fans: 220, cpFans: 145, soloFans: 78, revenue: 160, heat: 34, risk: 12, intimacy: 28, sincerity: 16, contract: 82, clarity: 88, pressure: 22 }
const statMeta: Record<StatKey, [string, string, typeof Users]> = {
  fans: ['总粉丝', '万', Users], cpFans: ['CP粉', '万', Heart], soloFans: ['唯粉', '万', Users], revenue: ['商业进度', '', BriefcaseBusiness],
  heat: ['热度', '', Flame], risk: ['风险', '', AlertTriangle], intimacy: ['关系', '', Sparkles], sincerity: ['真心', '', Heart],
  contract: ['契约', '', BriefcaseBusiness], clarity: ['清醒', '', Sparkles], pressure: ['压力', '', AlertTriangle],
}
const cpTypes = ['年上年下', '双强', '冤家', '救赎', '甜宠', '破镜重圆']
const identities = ['演员', '爱豆', '主播', '选秀新人']
const barrage = ['啊啊啊刚刚那个眼神谁懂', '工作而已，别嗑太真', '这对有点东西', '唯粉已经开始破防了', '是工业糖精还是内娱真爱', '他下意识扶腰了救命', '我先造谣式嗑糖', '经纪人今晚睡得着吗']
const cpComments = ['我嗑到真的了。', '他们对视那一下根本藏不住。', '别管，我先造谣式嗑糖。', '今天也是在垃圾堆里捡钻石的一天。']
const soloComments = ['能不能独立行走？', '别再捆绑了。', '营业痕迹太重。', '工作而已，别嗑太真。']
const passerComments = ['本来不认识，但刷多了有点好嗑。', '一眼工业糖精。', '这对确实有点东西。', '内娱终于有能看的连续剧了。']
const cpTypeComments: Record<string, string> = { '年上年下': '这种明目张胆的偏爱谁受得了。', '双强': '不是依附，是顶峰相见，双强最好嗑。', '冤家': '嘴上互怼，身体却永远先护住对方。', '救赎': '陪彼此走过低谷的人真的不一样。', '甜宠': '别解释了，这恋爱感已经溢出屏幕。', '破镜重圆': '他们看彼此的眼神里绝对有过去。' }
const commercialLevels = ['查无此人', '小有水花', '热门营业 CP', '当红 CP', '顶流 CP'] as const
const commercialLevel = (revenue: number) => commercialLevels[Math.min(4, Math.floor(revenue / 210))]

type SpecialSeed = [string, string, string]
const cpScenes: Record<string, SpecialSeed[]> = {
  '年上年下': [['年上深夜送药', '录制到深夜，对方咳嗽得厉害。你手边正好有一盒常备药。', '#他真的很会哄#'], ['年下直播撒娇', '直播弹幕起哄让年下撒个娇，镜头已经推到了你们面前。', '#年上年下的宿命感#'], ['领奖感谢前辈', '领奖台上只剩十秒，你想起一路以来对方的照顾。', '#偏爱真的藏不住#'], ['被欺负时护短', '综艺里对方被开了一个过分的玩笑，全场等你接话。', '#护短是下意识#']],
  '双强': [['同台竞技', '年度舞台要临时加一段双人竞技，导演问你们敢不敢正面对上。', '#顶峰相见#'], ['奖项竞争', '你们同时入围最佳艺人，采访区追问谁更值得拿奖。', '#双强就是最好嗑的#'], ['联手打脸黑粉', '一条黑热搜同时踩了你们两个人，工作室群里气氛凝固。', '#并肩作战#'], ['资源争夺后体面', '同一个代言最终选择了你，对方却第一个发来祝贺。', '#势均力敌的体面#']],
  '冤家': [['综艺互损', '主持人故意问你最受不了对方哪一点，观众席已经笑成一片。', '#他们到底熟不熟#'], ['游戏互坑', '综艺游戏进入背叛环节，你手里正好握着让对方出局的卡。', '#这俩又吵起来了#'], ['采访阴阳怪气', '记者问合作感受，对方刚刚在后台抢走了你最后一杯咖啡。', '#相爱相杀#'], ['吵完下意识护短', '你们刚在后台拌过嘴，主持人转头却拿对方开涮。', '#嘴硬但会护短#']],
  '救赎': [['黑热搜后安慰', '对方被黑热搜围攻后独自坐在休息室，手机屏幕还亮着。', '#他是他的光#'], ['事业低谷陪伴', '对方的新作品数据不佳，深夜只发来一句“我是不是不行”。', '#双向救赎#'], ['直播替对方解围', '直播里有人故意提起对方低谷期，现场突然安静。', '#温柔的人最有力量#'], ['崩溃时抱住', '收工后对方情绪失控，工作人员都在等你的反应。', '#陪伴比热搜重要#']],
  '甜宠': [['情侣挑战', '品牌直播临时加了情侣默契挑战，弹幕刷得几乎看不见人。', '#这还能是营业吗#'], ['情侣装争议', '造型师准备了两套颜色过分相似的衣服，团队还在犹豫。', '#甜得不像假的#'], ['综艺自然照顾', '录制现场降温，对方把外套忘在了休息室。', '#恋爱感溢出屏幕#'], ['粉丝要求撒糖', '超话冲到榜首，主持人把“撒个糖”三个字念了出来。', '#内娱甜度超标#']],
  '破镜重圆': [['被扒旧照片', '营销号翻出一张多年前的模糊合照，评论区开始考古。', '#他们以前是不是认识#'], ['避嫌后重逢', '你们刚经历一周避嫌，却在活动后台迎面撞上。', '#破镜重圆感#'], ['采访提到过去', '采访者突然问起第一次见面的时间，对方安静地看着你。', '#旧情复燃#'], ['冷战却记得习惯', '你们还在冷战，对方却顺手把你不吃的配菜挑了出去。', '#记得习惯最致命#']],
}
const identityScenes: Record<string, SpecialSeed[]> = {
  '演员': [['借位吻戏', '剧组花絮镜头还开着，导演临时讨论是否把借位改成真实角度。', '#吻戏花絮#'], ['同框路透', '路演结束后，代拍镜头捕捉到你们一起走向保姆车。', '#剧组路透好嗑#'], ['杀青宴同车', '杀青宴已经散场，只剩一辆车和几台没有关掉的镜头。', '#杀青宴深夜同车#']],
  '爱豆': [['双人舞台', '打歌舞台临时调整站位，你们会在副歌有八秒贴身互动。', '#双人舞台封神#'], ['演唱会对视', '安可舞台灯光亮起，你隔着人群第一眼就找到了对方。', '#演唱会对视#'], ['练习室站位变化', '练习室视频刚发出，粉丝发现你总在休息时站到对方身边。', '#站位变化谁懂#']],
  '主播': [['直播忘关麦', '下播按钮似乎没有生效，一通熟悉的深夜电话响了起来。', '#直播忘关麦#'], ['深夜连线', '凌晨一点，对方突然发来连麦邀请，直播间人数正在暴涨。', '#深夜连线#'], ['同时开播', '粉丝发现你们在不同直播间里播放着同一首背景音乐。', '#同时开播的巧合#']],
  '选秀新人': [['同组训练', '练习室只剩你们两个人，对方的动作还是卡在最后一拍。', '#练习室陪练#'], ['排名竞争', '排名公布前，你和对方只差一个出道位。', '#排名竞争也好嗑#'], ['淘汰边缘鼓励', '对方站在淘汰边缘，镜头正等着捕捉最后一句话。', '#公演拥抱#']],
}

const candies = [
  ['点赞微博', '你刷到对方新发的营业照，团队在群里问要不要留下一个公开痕迹。'],
  ['评论互动', '对方发了一条深夜收工微博，文案只有一句“今天也很长”。'],
  ['采访cue对方', '单人采访进入快问快答，主持人突然问最近最想合作的人。'],
  ['同款帽子', '机场出发前，助理发现你手边放着一顶和对方同款的帽子。'],
  ['用对方的梗', '综艺录制冷场，现场导演疯狂提示你接一个最近很火的内部梗。'],
  ['转发宣传', '对方的新剧今晚开播，你收到经纪人的营业提醒。'],
  ['直播叫昵称', '双人直播里，主持人问你们私下最常怎么称呼对方。'],
  ['被夸时吃醋', '主持人夸对方今天状态绝佳，镜头恰好推到你脸上。'],
  ['主持人吐槽时护短', '综艺里主持人开玩笑吐槽对方反应慢，全场都在等你的反应。'],
  ['后台偷看对方', '颁奖礼后台，你和对方隔着半条走廊，镜头正在扫过来。'],
  ['理想型像对方', '杂志快问快答里，你抽到了“理想型三个关键词”。'],
  ['合照站得很近', '品牌活动结束前要拍双人合照，摄影师让你们自由站位。'],
  ['对视挑战', '综艺临时加码三十秒对视挑战，现场观众已经开始尖叫。'],
  ['公主抱', '节目组安排默契挑战，需要从三个互动动作中选一个完成。'],
  ['红毯扶腰', '闪光灯下，对方的礼服差点被踩到，你就在一步之外。'],
  ['摔倒时接住', '游戏环节地面湿滑，对方向你的方向踉跄了一下。'],
  ['组队只选对方', '综艺分组开始，导演故意把选择权第一个交给你。'],
  ['双人杂志亲密拍摄', '摄影师要求再靠近一些，直到呼吸都几乎撞在一起。'],
  ['演唱会先找对方', '安可舞台灯光亮起，你隔着人群第一眼就找到了对方。'],
  ['获奖感言感谢对方', '你站在年度盛典领奖台上，最后还有十秒自由发言。'],
  ['崩溃时抱住', '录制结束，对方因为恶评情绪失控，工作人员都在场。'],
  ['戴着对方送的东西', '镜头扫过你的手腕，那件私人礼物正安静地露在袖口外。'],
  ['唯一特殊待遇', '团建游戏要求给在场一位艺人优先选择权，大家都在起哄。'],
  ['片场下意识照顾', '探班直播突然开启，对方咳嗽了一声，你手边正好有温水。'],
  ['直播忘关麦', '直播画面已经结束，麦克风却还连着，一通深夜电话响了起来。'],
  ['脱口而出对方习惯', '主持人问对方最讨厌吃什么，你在思考前就已经回答。'],
  ['被吓到抓住对方', '密室灯光骤暗，镜头切到夜视模式，你下意识抓住了身边的人。'],
  ['黑热搜公开护对方', '对方突然被黑热搜围攻，工作室群里所有人都在劝你别发声。'],
  ['深夜同框', '狗仔镜头里，你和对方深夜出现在同一家便利店门口。'],
  ['疑似接吻被拍', '停车场光线昏暗，一张借位照片正在营销号后台等待发送。'],
] as const

const sceneChoices = [
  ['只浏览，不留下痕迹', '点个赞就退出页面', '连赞三条旧微博'],
  ['礼貌回复“辛苦了”', '接住文案里的暗示', '评论只有你们懂的梗'],
  ['说期待和所有好演员合作', '自然提起对方的新剧', '笑着说“那个人知道是谁”'],
  ['换一顶更低调的帽子', '戴同款但错开机场', '直接戴着走进镜头中心'],
  ['把话题交还主持人', '轻轻复述一次那个梗', '笑到说不下去，默认内部梗'],
  ['让工作室按流程转发', '亲自转发并留一句鼓励', '卡零点转发：“我看了”'],
  ['叫全名，保持职业距离', '停顿一下，叫平时的简称', '脱口而出私人昵称'],
  ['笑着跟着鼓掌', '故意转开脸，被镜头抓到', '反问主持人：“有这么夸张吗？”'],
  ['跟着笑两声', '替对方解释一句', '当场护短：“他只是不想抢话”'],
  ['转身和工作人员聊天', '隔着人群看一眼就收回', '走过去替对方整理衣领'],
  ['回答几个安全关键词', '答案故意沾一点对方特征', '照着对方本人逐条描述'],
  ['按摄影师要求站位', '肩膀若有若无地贴近', '拍完还没松开对方的手'],
  ['笑场一次，主动结束挑战', '坚持到最后两秒才躲开', '对视结束后问：“你紧张什么？”'],
  ['选择背靠背合照', '先问对方介不介意', '直接把人抱起来转一圈'],
  ['提醒助理处理裙摆', '伸手虚扶一下', '下意识揽住腰，停了两秒'],
  ['叫工作人员过来帮忙', '伸手扶住手臂', '把人直接接进怀里'],
  ['选择流量最高的嘉宾', '犹豫后还是走向对方', '没等导演说完就只选对方'],
  ['保持杂志要求的距离', '贴近到能听见对方呼吸', '主动提出拍一张额头相抵'],
  ['按舞台动线走位', '在人群里看向对方一次', '隔着全场径直走到对方面前', '拿起麦克风只叫对方名字'],
  ['感谢团队与所有合作伙伴', '最后一句单独提起对方', '说“最难的时候有人一直在”', '看着台下说：“这座奖有你一半”'],
  ['让助理陪对方休息', '留在门外等情绪平复', '不顾镜头直接抱住对方', '关掉跟拍，牵着人离场'],
  ['立刻把礼物收进袖口', '不解释，让镜头扫过去', '对镜头晃一下手腕', '说这是“很重要的人”送的'],
  ['把机会公平留给别人', '最后还是把选择权给对方', '公开说对方永远有优先权', '补一句：“他和别人不一样”'],
  ['让助理把水递过去', '自然地把温水放到手边', '先摸额头再把水递过去', '直播里熟练地拿出对方的药'],
  ['立刻切断连线', '让助理小声提醒关麦', '接起电话，声音压得很低', '忘记镜头还在，叫出私人昵称'],
  ['假装记错，换个答案', '笑着补一句“合作久了”', '继续说出三个冷门习惯', '脱口而出：“他在家也这样”'],
  ['抓住工作人员的手臂', '抓住对方衣袖后立刻松开', '整个人躲到对方身后', '灯亮后还牵着手没发现'],
  ['保持沉默，交给工作室', '点赞一条替对方说话的微博', '发微博正面替对方澄清', '直播里说：“我相信他”'],
  ['错开时间，装作偶遇', '让团队放出工作行程', '并肩走出便利店', '替对方戴好帽子再一起离开'],
  ['要求营销号撤下照片', '发一张营业合照混淆视线', '不回应，让照片继续发酵', '承认靠得很近，但拒绝解释'],
] as const

const optionDelta = (level: number, optionIndex: number): Delta => {
  if (optionIndex === 0) return { cpFans: level * 2, revenue: level * 2, heat: level, risk: -level * 2, clarity: 4, contract: 1, pressure: -2 }
  if (optionIndex === 1) return { fans: level * 2, cpFans: level * 4, soloFans: -level, revenue: level * 5, heat: level * 5, risk: level * 2, intimacy: level * 2, clarity: -1, pressure: level }
  if (optionIndex === 2) return { fans: level * 5, cpFans: level * 8, soloFans: level * 3, revenue: level * 9, heat: level * 9, risk: level * 6, intimacy: level * 4, sincerity: level * 2, contract: -level * 2, clarity: -level * 3, pressure: level * 4 }
  return { fans: level * 8, cpFans: level * 12, soloFans: level * 6, revenue: level * 13, heat: level * 13, risk: level * 10, intimacy: level * 6, sincerity: level * 4, contract: -level * 4, clarity: -level * 6, pressure: level * 7 }
}

const makeScenes = (): Scene[] => candies.map(([title, text], index) => {
  const level = Math.floor(index / 6) + 1
  const names = sceneChoices[index]
  return {
    id: index, level, title, location: ['直播间', '品牌活动', '综艺后台', '颁奖礼', '片场休息室'][index % 5], text,
    options: names.map((name, optionIndex) => {
      const delta = optionDelta(level, optionIndex)
      const results = ['你选择了及时收手。场面很稳，但超话里有人开始抱怨糖分不足。', '你留下一点刚好够讨论的余地，团队准备观察舆情再决定是否推热搜。', `镜头把这一秒完整记录下来，${title}立刻冲进讨论区。`, '你把可解释范围推到了极限。热搜在涨，经纪人的电话也已经打了进来。']
      return { text: name, tag: ['安全', '暧昧', '高危', '塌房预警'][optionIndex], delta, result: results[optionIndex], hot: `#${title}#` }
    }),
  }
})
const scenes = makeScenes()
const makeSpecialScene = ([title, text, hot]: SpecialSeed, id: number, source: string): Scene => ({
  id, level: 3, title, text, location: source,
  options: [
    { text: '保持克制，把话题交回团队', tag: '安全', delta: optionDelta(2, 0), result: '你把场面稳稳收住。超话略有失望，但项目风险下降了。', hot },
    { text: '留一点只有粉丝看得懂的暗示', tag: '暧昧', delta: optionDelta(2, 1), result: '你没有把话说满，评论区却已经开始逐帧分析。', hot },
    { text: '顺势给镜头一个无法忽略的名场面', tag: '高危', delta: optionDelta(3, 2), result: `${title}被完整记录下来，专属热搜迅速上升。`, hot },
  ],
})
function getScene(game: GameState): Scene {
  if (game.choice === 0) {
    const pool = cpScenes[game.profile.cpType]
    return makeSpecialScene(pool[(game.week - 1) % pool.length], 100 + game.week, `${game.profile.cpType}专属`)
  }
  if (game.choice === 1) {
    const pool = identityScenes[game.profile.identity]
    return makeSpecialScene(pool[(game.week - 1) % pool.length], 200 + game.week, `${game.profile.identity}主场`)
  }
  return scenes[((game.week - 1) * 2 + game.choice - 2) % scenes.length]
}

const randomEvents = [
  { title: '品牌方要求加大营业', text: '新代言正在谈判，对方希望你们下周主动放一个大糖。', options: [{ text: '接下加码任务', delta: { revenue: 38, contract: 8, pressure: 9, risk: 6 } }, { text: '坚持原有节奏', delta: { contract: -5, clarity: 4 } }] },
  { title: '唯粉反噬', text: '广场里开始出现抵制捆绑词条，工作室评论区逐渐失控。', options: [{ text: '发单人营业照安抚', delta: { soloFans: 14, cpFans: -7, risk: -6 } }, { text: '让超话接着过年', delta: { cpFans: 18, heat: 10, risk: 12 } }] },
  { title: '热搜爆了', text: '刚刚的互动正在以肉眼可见的速度出圈，运营问要不要继续推。', options: [{ text: '顺势营业', delta: { cpFans: 24, fans: 16, revenue: 18, heat: 20, risk: 8 } }, { text: '及时降温', delta: { risk: -8, heat: -5, clarity: 5 } }] },
] as const
const romanceEvents: ActiveEvent[] = [
  { title: '深夜约会', text: '地下恋对象发来消息：今晚能不能见一面？附近已经有人认出你的车。', trace: '狗仔模糊爆料：某营业 CP 成员深夜现身餐厅，同行人身份不明。', options: [{ text: '去见 TA', delta: { sincerity: 15, risk: 15, intimacy: -5, pressure: -8 }, exposure: 18 }, { text: '拒绝', delta: { sincerity: -5, risk: -5, pressure: 10 }, exposure: -4 }, { text: '让经纪人打掩护', delta: { risk: 5, revenue: -18, pressure: 4 }, exposure: 6 }] },
  { title: '聊天记录泄露风险', text: '营销号放出一张打码聊天截图，语气像极了你的私人账号。', trace: '营销号暗示：聊天截图真实性未知，但时间线和行程疑似吻合。', options: [{ text: '立刻删记录', delta: { risk: -10, sincerity: -5 }, exposure: -10 }, { text: '装作没事', delta: { risk: 15 }, exposure: 12 }, { text: '顺势营业转移视线', delta: { heat: 10, risk: 5, cpFans: 10 }, exposure: 5 }] },
  { title: '地下恋对象想公开', text: 'TA 问你：我们还要这样躲多久？你必须给出一个答案。', trace: '吃瓜路人：最近总觉得某位艺人的私人状态不太对，有点故事。', options: [{ text: '公开', delta: { risk: 32, soloFans: 16, cpFans: -22, sincerity: 18 }, exposure: 34 }, { text: '拒绝', delta: { sincerity: -15, risk: -5, pressure: 12 }, exposure: -5 }, { text: '再等等', delta: { sincerity: 5, risk: 10 }, exposure: 9 }] },
  { title: '营业对象吃醋', text: '营业对象察觉你最近总在回避视线。收工后，TA 第一次主动问起你的私人行程。', trace: 'CP 粉观察：他们这周氛围有点奇怪，不会真的吵架了吧？', options: [{ text: '解释', delta: { intimacy: 5, risk: 5 }, exposure: 3 }, { text: '敷衍', delta: { intimacy: -15, contract: -12, pressure: 8 } }, { text: '反问 TA 是不是在意', delta: { sincerity: 10, intimacy: 4, risk: 6 }, exposure: 4 }] },
  { title: '情侣同款被扒', text: '粉丝把你和地下恋对象最近的照片拼在一起，同款物品已经开始扩散。', trace: '营销号爆料：有网友发现疑似情侣同款，工作室暂未回应。', options: [{ text: '立刻换掉', delta: { risk: -10, sincerity: -5 }, exposure: -8 }, { text: '说是品牌方安排', delta: { heat: 5, risk: 5 }, exposure: 4 }, { text: '故意放任发酵', delta: { heat: 20, risk: 20, soloFans: 10 }, exposure: 18 }] },
  { title: '节日陪谁过', text: '节日前夜，两边都在等你的回复：一个是营业安排，一个是不能见光的人。', trace: '经纪人警告：节日期间狗仔会加班，任何私人行程都必须提前报备。', options: [{ text: '陪营业对象', delta: { cpFans: 15, intimacy: 10, sincerity: -10 } }, { text: '陪地下恋对象', delta: { sincerity: 15, risk: 15, cpFans: -10 }, exposure: 15 }, { text: '独自营业', delta: { heat: 10, pressure: 10 } }] },
] as const

function clampStats(stats: Stats): Stats {
  return Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, Math.min(k === 'revenue' || k === 'fans' || k === 'cpFans' || k === 'soloFans' ? 9999 : 100, Math.max(0, Math.round(v)))])) as Stats
}
function addDelta(stats: Stats, delta: Delta): Stats {
  const next = { ...stats }
  Object.entries(delta).forEach(([key, value]) => { next[key as StatKey] += value ?? 0 })
  next.fans = next.cpFans + next.soloFans
  return clampStats(next)
}
function formatDelta(delta: Delta) {
  return Object.entries(delta).filter(([key, v]) => v && !['revenue', 'contract', 'clarity', 'pressure', 'fans'].includes(key)).map(([key, value]) => `${statMeta[key as StatKey][0]} ${Number(value) > 0 ? '+' : ''}${value}`).join(' · ')
}

function StartScreen({ onStart }: { onStart: (profile: { role: string; cpType: string; identity: string }) => void }) {
  const [role, setRole] = useState('不固定'); const [cpType, setCpType] = useState('双强'); const [identity, setIdentity] = useState('演员')
  return <main className="relative min-h-screen overflow-hidden px-5 py-10 md:px-10">
    <Background />
    <div className="relative mx-auto max-w-6xl">
      <header className="mb-10 flex items-center justify-between"><Logo /><span className="rounded-full border border-pink-400/30 bg-pink-500/10 px-4 py-2 text-xs tracking-[.25em] text-pink-200">STARLINK ENTERTAINMENT</span></header>
      <section className="glass overflow-hidden rounded-[32px]">
        <div className="border-b border-white/10 bg-gradient-to-r from-pink-500/15 via-purple-500/10 to-transparent px-7 py-8 md:px-12">
          <p className="mb-3 text-xs tracking-[.4em] text-pink-300">CONFIDENTIAL / CP PROJECT</p>
          <h1 className="text-4xl font-black tracking-tight md:text-6xl">艺人营业签约档案</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/55">你不是在围观热搜。你要亲手决定，每一个眼神、每一次避嫌，以及这场合约关系最终会走到哪里。</p>
        </div>
        <div className="grid gap-9 p-7 md:p-12 lg:grid-cols-[1.2fr_.8fr]">
          <div>
            <ChoiceBlock title="01 / 玩家属性" subtitle="选择你在营业关系中的公开人设">
              <div className="grid grid-cols-3 gap-3">{['1', '0', '不固定'].map(v => <SelectCard key={v} active={role === v} onClick={() => setRole(v)} title={v} subtitle={v === '1' ? '主动掌控' : v === '0' ? '克制留白' : '随剧情流动'} />)}</div>
            </ChoiceBlock>
            <ChoiceBlock title="02 / CP 类型" subtitle="项目组将据此调整营销话术">
              <div className="flex flex-wrap gap-2">{cpTypes.map(v => <button key={v} onClick={() => setCpType(v)} className={`rounded-full border px-4 py-2 text-sm transition ${cpType === v ? 'border-pink-400 bg-pink-500/20 text-pink-100' : 'border-white/10 bg-white/5 text-white/55 hover:border-white/30'}`}>{v}</button>)}</div>
            </ChoiceBlock>
            <ChoiceBlock title="03 / 初始身份" subtitle="不同身份从同一条热搜起跑">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{identities.map(v => <SelectCard key={v} active={identity === v} onClick={() => setIdentity(v)} title={v} subtitle="艺人档案" />)}</div>
            </ChoiceBlock>
          </div>
          <aside className="rounded-3xl border border-pink-400/20 bg-black/30 p-6">
            <p className="text-xs tracking-[.3em] text-pink-300">PROJECT PREVIEW</p>
            <div className="my-7 flex aspect-[4/3] items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-purple-700/40 to-pink-700/20">
              <div className="text-center"><Sparkles className="mx-auto mb-4 text-pink-300" size={38}/><p className="text-3xl font-black">{cpType}</p><p className="mt-2 text-sm text-white/45">{identity} · 属性 {role}</p></div>
            </div>
            <div className="space-y-3 text-sm text-white/55"><p>目标：8 周内冲刺顶流营业 CP</p><p>通关：CP 粉 500 万 / 商业等级「顶流 CP」</p><p>警告：风险爆表、唯粉反噬、关系破裂均可能终止项目</p></div>
            <button onClick={() => onStart({ role, cpType, identity })} className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-5 py-4 font-bold shadow-[0_0_30px_rgba(219,39,119,.28)] transition hover:brightness-110">签署营业合约 <ArrowRight size={18}/></button>
          </aside>
        </div>
      </section>
    </div>
  </main>
}

function GameDashboard({ game, setGame, choose, toSocial, reset }: GameProps) {
  const scene = getScene(game)
  return <main className="relative min-h-screen overflow-hidden px-4 py-5 md:px-7"><Background />
    <div className="relative mx-auto max-w-[1540px]">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><Logo /><div className="flex gap-2"><Badge>WEEK {game.week}</Badge><button onClick={reset} className="glass rounded-xl p-2.5 text-white/55 hover:text-white" title="重新开始"><RotateCcw size={17}/></button></div></header>
      <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_280px]">
        <StatsPanel stats={game.stats} lastDelta={game.lastDelta} />
        <section className="space-y-4">
          <div className="glass flex items-center justify-between rounded-2xl px-5 py-4"><div><p className="text-xs tracking-[.25em] text-pink-300">艺人营业监控后台</p><p className="mt-1 text-sm text-white/50">{game.profile.identity} · {game.profile.cpType} · 属性 {game.profile.role}</p></div><div className="text-right"><p className="text-2xl font-black">{game.choice}<span className="text-sm text-white/35"> / 4</span></p><p className="text-xs text-white/40">本周已完成</p></div></div>
          {game.choice < 4 ? <StoryChoiceCard scene={scene} onChoose={choose} result={game.feedback} /> : <div className="glass rise flex min-h-[480px] flex-col items-center justify-center rounded-3xl p-10 text-center"><Smartphone size={54} className="mb-5 text-pink-300"/><h2 className="text-3xl font-black">本周营业已完成</h2><p className="mt-3 max-w-md text-sm leading-7 text-white/50">热搜榜正在实时更新。打开手机，看看 CP 超话和唯粉广场今晚又吵成了什么样。</p><button onClick={toSocial} className="mt-8 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-7 py-4 font-bold">查看本周舆论反馈 <ChevronRight size={18}/></button></div>}
          <SecretPanel game={game} setGame={setGame}/>
        </section>
        <BarragePanel />
      </div>
    </div>
  </main>
}

function StoryChoiceCard({ scene, onChoose, result }: { scene: Scene; onChoose: (option: Option) => void; result: string }) {
  return <section className="glass rise rounded-3xl p-6 md:p-8">
    <div className="flex items-center justify-between"><Badge>糖点等级 {scene.level} / 5</Badge><span className="text-xs text-white/40">{scene.location}</span></div>
    <p className="mt-8 text-xs tracking-[.35em] text-pink-300">本周营业通告</p><h2 className="mt-3 text-3xl font-black">{scene.title}</h2><p className="mt-5 max-w-2xl leading-8 text-white/65">{scene.text}</p>
    {result ? <div className="mt-7 rounded-2xl border border-pink-400/20 bg-pink-500/10 p-5 text-sm leading-7 text-pink-100">{result}</div> : <div className="mt-8 grid gap-3">{scene.options.map((option, i) => <button key={option.text} onClick={() => onChoose(option)} className="neon-border group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[.045] p-4 text-left transition duration-300"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs text-white/45">{String.fromCharCode(65 + i)}</span><span className="flex-1 text-sm font-medium text-white/80">{option.text}</span><RiskTag tag={option.tag}/></button>)}</div>}
  </section>
}

function StatsPanel({ stats, lastDelta }: { stats: Stats; lastDelta: Delta }) {
  return <aside className="space-y-3">
    <StatGroup title="粉丝结构" subtitle="决定项目基本盘" keys={['cpFans', 'soloFans', 'fans']} stats={stats} lastDelta={lastDelta}/>
    <StatGroup title="核心状态" subtitle={`商业等级 · ${commercialLevel(stats.revenue)}`} keys={['heat', 'risk', 'intimacy', 'sincerity']} stats={stats} lastDelta={lastDelta}/>
  </aside>
}
const publicTips: Partial<Record<StatKey, string>> = { cpFans: '嗑 CP 的核心粉丝', soloFans: '只支持个人的粉丝', fans: 'CP 粉与唯粉总量', heat: '出圈与热搜能力', risk: '舆论与曝光压力', intimacy: '配合度与关系稳定', sincerity: '假戏真做的程度' }
function StatGroup({ title, subtitle, keys, stats, lastDelta }: { title: string; subtitle: string; keys: StatKey[]; stats: Stats; lastDelta: Delta }) {
  return <section className="glass rounded-2xl p-4"><div className="mb-3 flex items-center gap-2"><BarChart3 size={16} className="text-pink-300"/><div><p className="text-sm font-bold">{title}</p><p className="text-[10px] text-white/35">{subtitle}</p></div></div><div className="space-y-2">{keys.map(key => { const [label, unit, Icon] = statMeta[key]; const delta = key === 'fans' ? (lastDelta.cpFans ?? 0) + (lastDelta.soloFans ?? 0) : lastDelta[key]; return <div key={key} className="relative rounded-xl border border-white/[.07] bg-white/[.035] p-3"><div className="flex items-center gap-2"><Icon size={14} className={key === 'risk' ? 'text-red-300' : 'text-pink-300'}/><p className="text-xs text-white/60">{label}</p><p className="ml-auto font-bold">{stats[key]}<span className="ml-1 text-[10px] text-white/35">{unit}</span></p>{delta ? <span key={`${key}-${stats[key]}`} className={`float-up absolute right-2 top-0 text-xs font-bold ${delta > 0 ? 'text-emerald-300' : 'text-red-300'}`}>{delta > 0 ? '+' : ''}{delta}</span> : null}</div><p className="mt-1 text-[10px] text-white/30">{publicTips[key]}</p></div>})}</div></section>
}

function BarragePanel() { const all = [...barrage, ...barrage]; return <aside className="glass hidden h-[690px] overflow-hidden rounded-2xl p-4 xl:block"><div className="mb-4 flex items-center gap-2 text-sm font-bold"><MessageCircle size={17} className="text-purple-300"/> 实时舆论</div><div className="relative h-full overflow-hidden"><div className="marquee space-y-3">{all.map((text, i) => <div key={i} className={`rounded-xl border p-3 text-xs leading-5 ${i % 3 === 0 ? 'border-pink-400/20 bg-pink-500/10 text-pink-100' : 'border-white/[.06] bg-white/[.035] text-white/55'}`}><span className="mr-2 text-white/25">@{['超话巡逻员', '路人甲', '事业粉在线', '嗑学家'][i % 4]}</span>{text}</div>)}</div></div></aside> }

function SecretPanel({ game, setGame }: { game: GameState; setGame: (g: GameState) => void }) {
  if (game.romance) return <div className="glass rounded-2xl border-red-500/20 p-4"><div className="flex items-center gap-2 text-sm font-bold text-red-300"><BellRing size={16}/> 地下恋情：{game.romance}</div><p className="mt-2 text-xs leading-5 text-white/45">隐秘关系正在持续。曝光风险正在后台累积，经纪人会持续关注你的私人行程。</p></div>
  if (game.week < 2) return null
  return <div className="glass rounded-2xl p-4"><div className="flex items-center justify-between gap-4"><div><p className="text-sm font-bold text-pink-200">隐藏支线已解锁</p><p className="mt-1 text-xs text-white/40">不同对象有不同收益与曝光代价。</p></div><select onChange={e => e.target.value && setGame(beginRomance(game, e.target.value as Romance))} defaultValue="" className="rounded-xl border border-pink-400/20 bg-[#171221] px-3 py-2 text-xs text-pink-100"><option value="" disabled>触发地下恋</option>{['营业对象', '圈外恋人', '对家艺人', '前任', '工作人员'].map(v => <option key={v}>{v}</option>)}</select></div></div>
}

function WeeklySocialPhone({ game, next }: { game: GameState; next: () => void }) {
  const delta = game.weekDelta; const hots = game.weekMoments.slice(-4).map(m => m.hot); const highRisk = game.weekMoments.some(m => m.tag === '高危' || m.tag === '塌房预警'); const avoided = game.weekMoments.filter(m => m.tag === '安全').length >= 2
  return <main className="relative min-h-screen overflow-hidden px-4 py-7"><Background /><div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[.75fr_1.25fr]">
    <section><Logo/><p className="mt-14 text-xs tracking-[.35em] text-pink-300">WEEKLY PUBLIC OPINION REPORT</p><h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">热搜不是结果。<br/><span className="bg-gradient-to-r from-pink-300 to-purple-400 bg-clip-text text-transparent">是下一周的筹码。</span></h1><p className="mt-5 max-w-md text-sm leading-7 text-white/50">每一次营业，都有人嗑到失眠，也有人连夜脱粉。经纪公司已生成本周舆论简报。</p>
      <button onClick={next} className="mt-8 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-4 font-bold">确认周报，进入下一周 <ArrowRight size={17}/></button></section>
    <div className="mx-auto w-full max-w-[430px] rounded-[42px] border border-white/20 bg-black p-3 shadow-[0_0_80px_rgba(168,85,247,.24)]">
      <div className="h-[760px] overflow-y-auto rounded-[31px] bg-[#10101a]">
        <div className="sticky top-0 z-10 border-b border-white/10 bg-[#161222]/90 px-5 pb-4 pt-5 backdrop-blur-xl"><div className="mb-5 flex items-center justify-between text-[10px] text-white/45"><span>09:41</span><span>● ● ●</span></div><p className="text-xs tracking-[.25em] text-pink-300">WEEK {game.week} REPORT</p><div className="mt-3 flex items-end justify-between"><div><p className="text-2xl font-black">本周热度 {Math.min(5, Math.max(1, Math.ceil(game.stats.heat / 20)))} 星</p><p className="mt-1 text-xs text-white/40">CP 排名 TOP {Math.max(1, 12 - Math.floor(game.stats.heat / 10))}</p></div><Flame className="text-red-400" fill="currentColor"/></div></div>
        <div className="space-y-3 p-3">
          <PhoneCard title="数据速览"><div className="grid grid-cols-3 gap-2">{[['CP 粉', delta.cpFans], ['热度', delta.heat], ['风险', delta.risk]].map(([l,v]) => <div key={String(l)} className="rounded-xl bg-white/5 p-2 text-center"><p className="text-[10px] text-white/40">{l}</p><p className={`mt-1 text-sm font-bold ${Number(v) >= 0 ? 'text-pink-300' : 'text-emerald-300'}`}>{Number(v) > 0 ? '+' : ''}{v ?? 0}</p></div>)}</div></PhoneCard>
          <PhoneCard title="微博热搜榜" icon={<Flame size={15} className="text-red-400"/>}>{(hots.length ? hots : ['#这还能是营业吗#']).map((hot, i) => <div key={hot + i} className="rise flex items-center gap-3 border-b border-white/[.06] py-3 text-sm last:border-0"><span className={i < 3 ? 'font-black text-red-400' : 'text-white/30'}>{i + 1}</span><span className="flex-1">{hot}</span><span className="rounded bg-red-500/20 px-1 text-[10px] text-red-300">{i === 0 ? '爆' : '热'}</span></div>)}</PhoneCard>
          <PhoneCard title="营销号爆料" icon={<TrendingUp size={15} className="text-amber-300"/>}><Post name="娱乐圈雷达" text={highRisk ? '某营业 CP 本周互动已经不能用普通同事解释，经纪人今晚应该很忙。' : avoided ? '双方本周明显减少互动，是项目降温还是刻意避嫌？' : '最新活动互动被逐帧分析，这对真的只是营业吗？'}/>{game.weekTraces.length ? game.weekTraces.map(trace => <Post key={trace} name="瓜田观察室" text={trace}/>) : <Post name="瓜田观察室" text={`${game.profile.cpType}这条线最近越来越有连续剧感。`}/>}</PhoneCard>
          <PhoneCard title="CP 超话" pink icon={<Heart size={15} className="text-pink-300"/>}><p className="mb-2 text-[11px] text-pink-200/60">超话 Lv.{Math.min(15, Math.floor(game.stats.cpFans / 25) + 1)} · 今日签到 {(game.stats.cpFans * 831).toLocaleString()}</p>{(highRisk ? [cpTypeComments[game.profile.cpType],'这已经不是营业范围了吧。','今晚超话谁都别睡。'] : avoided ? ['是不是最近在刻意避嫌？','糖断了，我有点焦虑。','别急，冷淡期也是剧情的一部分。'] : [cpTypeComments[game.profile.cpType], ...cpComments.slice(0,2)]).map((v,i) => <Post key={v} name={['嗑学研究所','隐婚观察员','糖点搬运工'][i]} text={v}/>)}</PhoneCard>
          <PhoneCard title="唯粉广场"><div className="space-y-2">{(highRisk ? ['营业能不能有点边界？','唯粉真的要破防了。','别再拿私人感情炒作。'] : avoided ? ['终于开始独立行走了。','这周工作室做得不错。','少一点捆绑，多一点作品。'] : soloComments.slice(0,3)).map(v => <p key={v} className="rounded-xl bg-blue-400/5 p-3 text-xs text-blue-100/60">{v}</p>)}</div></PhoneCard>
          <PhoneCard title="路人评论"><div className="space-y-2">{passerComments.slice(0,3).map(v => <p key={v} className="text-xs leading-5 text-white/50">「{v}」</p>)}</div></PhoneCard>
          <PhoneCard title="经纪人周报" icon={<BriefcaseBusiness size={15} className="text-emerald-300"/>}><p className="text-xs leading-6 text-white/60">{managerAdvice(game)}</p></PhoneCard>
        </div>
      </div>
    </div>
  </div></main>
}

function EventModal({ event, onChoose }: { event: ActiveEvent; onChoose: (option: EventOption) => void }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"><div className="pulse-red relative w-full max-w-lg rounded-3xl border border-red-500/40 bg-gradient-to-br from-[#250b14] to-[#09090f] p-7 shadow-2xl"><AlertTriangle size={34} className="text-red-400"/><p className="mt-5 text-xs tracking-[.35em] text-red-300">HIGH RISK EVENT</p><h2 className="mt-3 text-3xl font-black">{event.title}</h2><p className="mt-4 text-sm leading-7 text-white/60">{event.text}</p><div className="mt-7 space-y-3">{event.options.map(option => <button key={option.text} onClick={() => onChoose(option)} className="flex w-full items-center justify-between rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-left text-sm font-bold transition hover:border-red-300/60 hover:bg-red-500/20">{option.text}<ChevronRight size={16}/></button>)}</div></div></div>
}

function EndingScreen({ game, ending, reset }: { game: GameState; ending: Ending; reset: () => void }) {
  return <main className="relative min-h-screen overflow-hidden px-5 py-10"><Background/><div className="relative mx-auto max-w-5xl"><Logo/><section className="glass mt-10 overflow-hidden rounded-[32px]"><div className={`px-7 py-10 md:px-12 ${ending.tone}`}><p className="text-xs tracking-[.35em] text-white/60">ENTERTAINMENT BREAKING NEWS</p><h1 className="mt-5 text-4xl font-black md:text-6xl">{ending.title}</h1><p className="mt-5 max-w-2xl leading-7 text-white/65">{ending.copy}</p></div><div className="grid gap-7 p-7 md:grid-cols-2 md:p-12"><div><h3 className="mb-4 font-bold">最终数值</h3><div className="grid grid-cols-3 gap-2">{(['cpFans','soloFans','fans','heat','risk','intimacy','sincerity'] as StatKey[]).map(k => <div key={k} className="rounded-xl bg-white/5 p-3"><p className="text-[10px] text-white/40">{statMeta[k][0]}</p><p className="mt-1 font-bold">{game.stats[k]}<span className="text-[10px] text-white/30">{statMeta[k][1]}</span></p></div>)}<div className="rounded-xl bg-amber-500/10 p-3"><p className="text-[10px] text-amber-200/50">商业等级</p><p className="mt-1 text-xs font-bold text-amber-200">{commercialLevel(game.stats.revenue)}</p></div></div></div><div><h3 className="mb-4 font-bold">名场面 TOP 3</h3><div className="space-y-2">{game.moments.slice(-3).reverse().map((m,i) => <div key={m.title+i} className="rounded-xl bg-pink-500/10 p-3 text-sm text-pink-100"><span className="mr-3 text-pink-400">0{i+1}</span>{m.title}</div>)}</div></div><div className="md:col-span-2"><p className="text-xs tracking-[.25em] text-white/35">粉丝最终评价</p><p className="mt-3 text-xl font-bold text-pink-200">“{ending.title.includes('塌房') ? '原来所有真情实感，最后都成了互联网考古素材。' : '这一季内娱连续剧，我愿意追到大结局。'}”</p></div><button onClick={reset} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-4 font-bold"><RotateCcw size={17}/> 重新开始</button></div></section></div></main>
}

type EventOption = { text: string; delta: Delta; exposed?: boolean; unlink?: boolean; exposure?: number }
type ActiveEvent = { title: string; text: string; trace?: string; options: readonly EventOption[] }
type GameState = { page: Page; week: number; choice: number; stats: Stats; profile: { role: string; cpType: string; identity: string }; moments: Moment[]; weekMoments: Moment[]; weekDelta: Delta; lastDelta: Delta; feedback: string; romance: Romance; exposure: number; weekTraces: string[]; exposed: boolean; unlinked: boolean; ending: Ending | null; event: ActiveEvent | null }
type GameProps = { game: GameState; setGame: (g: GameState) => void; choose: (o: Option) => void; toSocial: () => void; reset: () => void }
const emptyDelta: Delta = {}

function createGame(profile = { role: '不固定', cpType: '双强', identity: '演员' }): GameState { return { page: 'start', week: 1, choice: 0, stats: initialStats, profile, moments: [], weekMoments: [], weekDelta: {}, lastDelta: {}, feedback: '', romance: null, exposure: 0, weekTraces: [], exposed: false, unlinked: false, ending: null, event: null } }
function restoreGame(saved: string | null): GameState {
  if (!saved) return createGame()
  try {
    const game = JSON.parse(saved) as Partial<GameState>
    const fallback = createGame(game.profile)
    return { ...fallback, ...game, stats: { ...fallback.stats, ...game.stats }, exposure: game.exposure ?? 0, weekTraces: game.weekTraces ?? [] }
  } catch {
    localStorage.removeItem('cp-simulator-save')
    return createGame()
  }
}
function mergeDelta(a: Delta, b: Delta): Delta { const out = { ...a }; Object.entries(b).forEach(([k,v]) => out[k as StatKey] = (out[k as StatKey] ?? 0) + (v ?? 0)); return out }
function managerAdvice(game: GameState) { if (game.exposure > 55) return '私人行程已经引起注意。如果下周再被拍一次，公司很难继续压。'; if (game.stats.risk > 70) return '风险已经接近警戒线。下周必须降温，尤其注意地下恋痕迹。'; if (game.stats.soloFans > game.stats.cpFans * .8) return '唯粉情绪偏高。建议安排一次有分寸的双人露出，稳住 CP 粉基本盘。'; if (game.stats.heat < 45) return '本周热度不足。品牌方希望下周至少补一个三级糖，但别用力过猛。'; return `项目走势良好。目前商业等级为「${commercialLevel(game.stats.revenue)}」，继续把“像真的”控制在可解释范围内。` }
function getEnding(game: GameState, force = false): Ending | null {
  const s = game.stats
  if (game.exposed || (game.romance && (game.exposure >= 100 || s.risk >= 100))) return { title: game.romance === '营业对象' ? '史诗级诈骗 CP 塌房' : '爆嫂塌房，全网震荡', copy: '模糊的时间线终于被拼成实锤。代言撤退，热搜爆炸，曾经的糖点一夜之间全部变成审判材料。', tone: 'bg-gradient-to-r from-red-900/80 to-black' }
  if (game.unlinked || s.intimacy <= 0 || s.contract <= 0) return { title: '解绑单飞，CP 梦碎', copy: '项目在最热闹的时候戛然而止。有人庆祝终于独立行走，也有人留在超话里反复重播旧视频。', tone: 'bg-gradient-to-r from-slate-800 to-black' }
  if (s.risk >= 100) return { title: '舆论失控，项目紧急终止', copy: '热搜不再是筹码，而是一场无法扑灭的大火。经纪公司连夜暂停全部双人行程。', tone: 'bg-gradient-to-r from-red-900/80 to-black' }
  if (s.soloFans > s.cpFans) return { title: '唯粉反噬，CP 梦碎', copy: '广场争吵最终压过了所有糖点。捆绑标签成为双方粉丝最不愿再提起的过去。', tone: 'bg-gradient-to-r from-blue-900/70 to-black' }
  if (s.cpFans >= 500 && commercialLevel(s.revenue) === '顶流 CP' && s.cpFans >= s.soloFans && s.risk < 80 && s.intimacy > 50) return s.sincerity > 80 && s.intimacy > 80 ? { title: '假戏真做，全网疯嗑', copy: '合约之外的眼神终于不再需要解释。你们拿到了事业，也悄悄拿到了比热搜更珍贵的东西。', tone: 'bg-gradient-to-r from-pink-800/80 to-purple-900/70' } : { title: '年度顶流营业 CP 诞生', copy: '你把每一秒镜头都变成了商业价值。这个夏天，全网都在追你们写下的连续剧。', tone: 'bg-gradient-to-r from-purple-800/80 to-pink-800/70' }
  if (force) return { title: '热度散场，最终糊掉', copy: '并不是每一对营业 CP 都能等到爆款。项目安静结束，只剩少数老粉还记得那些片段。', tone: 'bg-gradient-to-r from-slate-800 to-black' }
  return null
}

function identityGrowth(identity: string, delta: Delta): Delta {
  const next = { ...delta }
  if (identity === '演员') { next.heat = Math.round((next.heat ?? 0) * .9); next.revenue = Math.round((next.revenue ?? 0) * .9); if ((next.cpFans ?? 0) > 0) next.soloFans = (next.soloFans ?? 0) + 2 }
  if (identity === '爱豆') { next.cpFans = Math.round((next.cpFans ?? 0) * 1.25); next.soloFans = Math.round((next.soloFans ?? 0) * 1.35); next.risk = Math.round((next.risk ?? 0) * 1.15) }
  if (identity === '主播') { next.revenue = Math.round((next.revenue ?? 0) * 1.35); next.heat = Math.round((next.heat ?? 0) * 1.2); next.risk = (next.risk ?? 0) + 2 }
  if (identity === '选秀新人') { next.cpFans = Math.round((next.cpFans ?? 0) * 1.2); next.intimacy = Math.round((next.intimacy ?? 0) * 1.35); next.sincerity = Math.round((next.sincerity ?? 0) * 1.35); next.pressure = (next.pressure ?? 0) + 3 }
  return next
}
function cpStyleGrowth(cpType: string, delta: Delta): Delta {
  const next = { ...delta }
  if (cpType === '年上年下' || cpType === '甜宠') next.intimacy = Math.round((next.intimacy ?? 0) * 1.2)
  if (cpType === '双强') next.revenue = Math.round((next.revenue ?? 0) * 1.18)
  if (cpType === '冤家') { next.heat = Math.round((next.heat ?? 0) * 1.2); next.risk = (next.risk ?? 0) + ((next.heat ?? 0) > 0 ? 2 : 0) }
  if (cpType === '救赎') { next.sincerity = Math.round((next.sincerity ?? 0) * 1.22); next.pressure = (next.pressure ?? 0) - 2 }
  if (cpType === '破镜重圆') { next.sincerity = Math.round((next.sincerity ?? 0) * 1.3); next.risk = (next.risk ?? 0) + ((next.heat ?? 0) > 0 ? 2 : 0) }
  return next
}
function beginRomance(game: GameState, romance: Romance): GameState {
  const effects: Record<Exclude<Romance, null>, { delta: Delta; exposure: number; trace: string }> = {
    '营业对象': { delta: { sincerity: 16, intimacy: 14, risk: 8, pressure: -8 }, exposure: 10, trace: 'CP 粉观察：最近的眼神越来越不像演的。' },
    '圈外恋人': { delta: { sincerity: 10, pressure: -12, risk: 3 }, exposure: 4, trace: '营销号暗示：某艺人私人行程出现神秘素人。' },
    '对家艺人': { delta: { sincerity: 8, heat: 18, risk: 18, cpFans: -12 }, exposure: 18, trace: '狗仔预告：两位看似毫无交集的艺人，私下关系并不简单。' },
    '前任': { delta: { sincerity: 14, risk: 12, pressure: 5 }, exposure: 14, trace: '网友考古：旧照片时间线疑似出现同一个人。' },
    '工作人员': { delta: { sincerity: 8, risk: 22, soloFans: 8 }, exposure: 28, trace: '匿名爆料：某艺人与身边工作人员关系过近。' },
  }
  if (!romance) return game
  const effect = effects[romance]
  return { ...game, romance, stats: addDelta(game.stats, effect.delta), exposure: game.exposure + effect.exposure, weekTraces: [...game.weekTraces, effect.trace] }
}

function App() {
  const [game, setGame] = useState<GameState>(() => restoreGame(localStorage.getItem('cp-simulator-save')))
  useEffect(() => { localStorage.setItem('cp-simulator-save', JSON.stringify(game)) }, [game])
  const reset = () => { localStorage.removeItem('cp-simulator-save'); setGame(createGame()) }
  const start = (profile: GameState['profile']) => setGame({ ...createGame(profile), page: 'game' })
  const choose = (option: Option) => {
    const scene = getScene(game); const delta = cpStyleGrowth(game.profile.cpType, identityGrowth(game.profile.identity, option.delta)); const stats = addDelta(game.stats, delta); const moment = { title: scene.title, hot: option.hot, delta, tag: option.tag, source: scene.location }
    setGame({ ...game, stats, lastDelta: delta, weekDelta: mergeDelta(game.weekDelta, delta), moments: [...game.moments, moment], weekMoments: [...game.weekMoments, moment], feedback: `${option.result} ${formatDelta(delta)}` })
    window.setTimeout(() => setGame(g => {
      const nextChoice = g.choice + 1; const shouldEvent = nextChoice === 2 && Math.random() > (g.profile.identity === '主播' ? .2 : .38)
      const romancePool = g.romance === '营业对象' ? romanceEvents.filter(event => event.title !== '营业对象吃醋') : romanceEvents
      const pool = g.romance ? romancePool : randomEvents; const event = shouldEvent ? pool[Math.floor(Math.random() * pool.length)] : null
      return { ...g, choice: nextChoice, feedback: '', event }
    }), 850)
  }
  const eventChoose = (option: EventOption) => setGame(g => ({ ...g, stats: addDelta(g.stats, option.delta), lastDelta: option.delta, weekDelta: mergeDelta(g.weekDelta, option.delta), exposure: Math.max(0, g.exposure + (option.exposure ?? 0)), weekTraces: g.event?.trace ? [...g.weekTraces, g.event.trace] : g.weekTraces, exposed: g.exposed || !!option.exposed, unlinked: g.unlinked || !!option.unlink, event: null }))
  const toSocial = () => setGame({ ...game, page: 'social' })
  const next = () => { const ending = getEnding(game, game.week >= 8); setGame(ending ? { ...game, page: 'ending', ending } : { ...game, page: 'game', week: game.week + 1, choice: 0, weekMoments: [], weekDelta: {}, weekTraces: [], lastDelta: emptyDelta }) }
  const view = game.page === 'start' ? <StartScreen onStart={start}/> : game.page === 'social' ? <WeeklySocialPhone game={game} next={next}/> : game.page === 'ending' && game.ending ? <EndingScreen game={game} ending={game.ending} reset={reset}/> : <GameDashboard game={game} setGame={setGame} choose={choose} toSocial={toSocial} reset={reset}/>
  return <>{view}{game.event ? <EventModal event={game.event} onChoose={eventChoose}/> : null}</>
}

function Background() { return <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden bg-[#070711]"><div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-purple-700/30 blur-[100px]"/><div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-pink-700/20 blur-[120px]"/><div className="noise absolute inset-0"/></div> }
function Logo() { return <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 shadow-[0_0_24px_rgba(219,39,119,.35)]"><Star size={19} fill="white"/></span><div><p className="font-black tracking-wider">CP 营业模拟器</p><p className="text-[10px] tracking-[.22em] text-white/35">STAR BUSINESS CONTROL</p></div></div> }
function Badge({ children }: { children: React.ReactNode }) { return <span className="rounded-full border border-pink-400/20 bg-pink-500/10 px-3 py-1 text-xs font-bold text-pink-200">{children}</span> }
function RiskTag({ tag }: { tag: string }) { return <span className={`rounded-full px-2.5 py-1 text-[10px] ${tag === '安全' ? 'bg-emerald-500/10 text-emerald-300' : tag === '暧昧' ? 'bg-pink-500/15 text-pink-300' : 'bg-red-500/15 text-red-300'}`}>{tag}</span> }
function ChoiceBlock({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) { return <div className="mb-8"><p className="font-bold">{title}</p><p className="mb-4 mt-1 text-xs text-white/40">{subtitle}</p>{children}</div> }
function SelectCard({ active, onClick, title, subtitle }: { active: boolean; onClick: () => void; title: string; subtitle: string }) { return <button onClick={onClick} className={`rounded-2xl border p-4 text-left transition ${active ? 'border-pink-400/70 bg-pink-500/15 shadow-[0_0_20px_rgba(219,39,119,.12)]' : 'border-white/10 bg-white/[.035] hover:border-white/30'}`}><p className="text-xl font-black">{title}</p><p className="mt-2 text-[10px] tracking-wider text-white/35">{subtitle}</p></button> }
function PhoneCard({ title, icon, pink, children }: { title: string; icon?: React.ReactNode; pink?: boolean; children: React.ReactNode }) { return <section className={`rounded-2xl border p-4 ${pink ? 'border-pink-400/20 bg-pink-500/10' : 'border-white/[.07] bg-white/[.035]'}`}><div className="mb-3 flex items-center gap-2 text-sm font-bold">{icon}{title}</div>{children}</section> }
function Post({ name, text }: { name: string; text: string }) { return <div className="border-b border-white/[.06] py-3 last:border-0"><p className="text-[11px] font-bold text-pink-300">@{name}</p><p className="mt-1 text-xs leading-5 text-white/60">{text}</p></div> }

export default App
