import { useEffect, useState } from 'react'
import { AlertTriangle, Archive, ArrowRight, BarChart3, BellRing, BriefcaseBusiness, CheckCircle2, ChevronRight, Flame, Heart, LockKeyhole, MessageCircle, RotateCcw, Smartphone, Sparkles, Star, TrendingUp, Trophy, Users } from 'lucide-react'

type StatKey = 'fans' | 'cpFans' | 'soloFans' | 'passerFans' | 'revenue' | 'heat' | 'risk' | 'intimacy' | 'sincerity' | 'contract' | 'clarity' | 'pressure'
type Stats = Record<StatKey, number>
type Delta = Partial<Stats>
type Page = 'start' | 'game' | 'social' | 'ending'
type Romance = '营业对象' | '圈外恋人' | '对家艺人' | '前任' | '工作人员' | null
type Option = { text: string; tag: string; delta: Delta; result: string; hot: string; romance?: Romance; unlink?: boolean; exposed?: boolean }
type Scene = { id: number; level: number; title: string; location: string; text: string; options: Option[] }
type Moment = { title: string; hot: string; delta: Delta; tag?: string; source?: string }
type Ending = { title: string; copy: string; tone: string }
type EraId = 1 | 2 | 3 | 4
type Flow = 'briefing' | 'activity' | 'incident' | 'ready'
type Plan = { title: string; desc: string; resource: string; tag: string; delta: Delta; hot: string }
type ArchiveData = { highestCpFans: number; hottestTopic: string; hottestHeat: number; bestEnding: string; romances: string[]; endings: string[] }
type BalanceLog = { week: number; source: string; delta: Delta }

const initialStats: Stats = { fans: 18, cpFans: 8, soloFans: 6, passerFans: 4, revenue: 12, heat: 8, risk: 4, intimacy: 34, sincerity: 8, contract: 88, clarity: 92, pressure: 10 }
const statMeta: Record<StatKey, [string, string, typeof Users]> = {
  fans: ['总粉丝', '万', Users], cpFans: ['CP粉', '万', Heart], soloFans: ['唯粉', '万', Users], passerFans: ['路人粉', '万', Users], revenue: ['商业进度', '', BriefcaseBusiness],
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
const commercialLevel = (revenue: number) => commercialLevels[Math.min(4, Math.floor(revenue / 130))]
const emptyArchive: ArchiveData = { highestCpFans: 0, hottestTopic: '暂无记录', hottestHeat: 0, bestEnding: '尚未解锁', romances: [], endings: [] }
const eras: Record<EraId, { name: string; range: string; subtitle: string; target: string; resources: string[]; situation: string }> = {
  1: { name: '糊咖求生期', range: '0 - 50 万 CP 粉', subtitle: '没有团队推热搜，只能靠自己把第一批粉丝留下。', target: 'CP 粉达到 50 万', resources: ['同框直播', '评论区互动', '发同款', '合拍视频', '双人自拍'], situation: '超话还没有姓名。运营给你们一周时间，证明这对 CP 值得继续投入。' },
  2: { name: '上升期', range: '50 - 200 万 CP 粉', subtitle: '小资源开始进场，公司也第一次认真审视你们的商业潜力。', target: 'CP 粉达到 200 万', resources: ['小杂志', '小品牌合作', '网剧花絮', '小型综艺'], situation: '品牌和小型综艺递来邀约，唯粉也开始出现。你要决定这周怎样扩大基本盘。' },
  3: { name: '爆红期', range: '200 - 500 万 CP 粉', subtitle: '你们进入娱乐圈中心，每个镜头都可能冲上热搜。', target: 'CP 粉达到 500 万', resources: ['红毯', '品牌代言', '热搜榜', '双人封面', '大型综艺'], situation: '代拍、营销号和对家都盯上了你们。本周曝光会很大，营业尺度必须提前定好。' },
  4: { name: '顶流期', range: '500 万+ CP 粉', subtitle: '涨粉已经不是唯一目标。真正困难的是守住这座高楼。', target: '控制风险，守住顶流位置', resources: ['国际活动', '资本博弈', '单飞谈判', '地下恋', '长期跟拍'], situation: '顶流意味着没有私人空间。品牌、公司、狗仔和彼此的感情都在要求你做出选择。' },
}
function getEra(cpFans: number): EraId { return cpFans >= 500 ? 4 : cpFans >= 200 ? 3 : cpFans >= 50 ? 2 : 1 }
const timelinePlans: Record<EraId, Plan[]> = {
  1: [
    { title: '同框直播', desc: '自己开一场低成本直播，用自然互动积累第一批 CP 粉。', resource: '直播间', tag: '稳健', delta: { cpFans: 10, heat: 6, revenue: 12, intimacy: 3, risk: 1 }, hot: '#新人连麦有点好嗑#' },
    { title: '评论区互动', desc: '在对方微博下面留一句只有熟人才会说的话。', resource: '微博评论区', tag: '安全', delta: { cpFans: 6, heat: 3, revenue: 5, intimacy: 2, risk: -2 }, hot: '#评论区发现一颗糖#' },
    { title: '合拍短视频', desc: '拍一支有记忆点的双人视频，赌一次小范围出圈。', resource: '短视频', tag: '进取', delta: { cpFans: 18, heat: 11, revenue: 16, risk: 5, pressure: 3 }, hot: '#十八线小情侣感#' },
  ],
  2: [
    { title: '小杂志双人采访', desc: '第一次正式双采，让粉丝看到镜头外的默契。', resource: '小杂志', tag: '稳健', delta: { cpFans: 22, soloFans: 3, heat: 10, revenue: 38, intimacy: 4, risk: 3 }, hot: '#第一次双人采访#' },
    { title: '接下品牌直播', desc: '品牌希望互动更甜一些，商业回报不错，但公司会盯得更紧。', resource: '小品牌合作', tag: '商业', delta: { cpFans: 30, soloFans: 5, heat: 16, revenue: 62, risk: 8, pressure: 5 }, hot: '#品牌直播营业过甜#' },
    { title: '网剧花絮营业', desc: '借网剧拍摄放出自然花絮，路线更稳，也更容易吸引路人。', resource: '网剧花絮', tag: '口碑', delta: { cpFans: 18, soloFans: 5, heat: 11, revenue: 30, intimacy: 6, risk: 2 }, hot: '#网剧花絮比正片甜#' },
  ],
  3: [
    { title: '红毯同框', desc: '用一次正式红毯制造名场面，热度很高，风险也开始放大。', resource: '红毯', tag: '高危', delta: { cpFans: 68, soloFans: 12, heat: 25, revenue: 92, risk: 16, pressure: 8 }, hot: '#红毯同框封神#' },
    { title: '双人封面', desc: '杂志邀请拍摄双封。保持距离可以稳，靠近一点就可能爆。', resource: '双人封面', tag: '商业', delta: { cpFans: 48, soloFans: 8, heat: 19, revenue: 110, intimacy: 6, risk: 8 }, hot: '#双人封面宿命感#' },
    { title: '大型综艺组队', desc: '在全网直播的综艺里只选对方，粉圈大战也会同步升级。', resource: '大型综艺', tag: '进取', delta: { cpFans: 82, soloFans: 18, heat: 30, revenue: 88, risk: 20, pressure: 10 }, hot: '#综艺组队只选对方#' },
  ],
  4: [
    { title: '国际活动控场', desc: '保持体面距离，巩固顶流商业价值，不再冒险追求短期爆点。', resource: '国际活动', tag: '守成', delta: { cpFans: 22, soloFans: 12, heat: 10, revenue: 110, risk: -8, contract: 4 }, hot: '#顶流 CP 国际同框#' },
    { title: '资本要求加码', desc: '品牌希望复制出圈名场面。收益诱人，但顶流期一次失控就会反噬。', resource: '资本博弈', tag: '高危', delta: { cpFans: 58, soloFans: 28, heat: 30, revenue: 145, risk: 22, pressure: 14 }, hot: '#顶流营业还是动真心#' },
    { title: '讨论解绑单飞', desc: '减少捆绑，为个人事业留后路。风险下降，但关系和 CP 粉都会动摇。', resource: '单飞谈判', tag: '抉择', delta: { cpFans: -28, soloFans: 32, heat: -8, risk: -12, intimacy: -18, contract: -22 }, hot: '#顶流 CP 疑似降温#' },
  ],
}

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
const sceneOptionText: Record<string, [string, string, string]> = {
  '年上深夜送药': ['让助理把药送过去', '亲自送药，叮嘱一句早点休息', '直播镜头前熟练地替对方找好剂量'],
  '年下直播撒娇': ['笑着把话题岔开', '顺着弹幕哄一句“别闹”', '低声问：“回去再哄你，行不行？”'],
  '领奖感谢前辈': ['按流程感谢整个团队', '最后单独提一句对方的帮助', '看着台下说：“没有他，就没有今天的我”'],
  '被欺负时护短': ['交给主持人圆场', '半开玩笑地替对方挡回去', '直接冷下脸：“这个玩笑不好笑”'],
  '同台竞技': ['认真完成自己的部分', '赢下比赛后主动和对方击掌', '把麦克风递过去：“下一局，只想和你比”'],
  '奖项竞争': ['说每个入围者都值得', '夸对方是最想遇到的对手', '笑着说：“奖归谁都行，我们一起回家”'],
  '联手打脸黑粉': ['让工作室分别回应', '转发对方的澄清微博', '一起开直播，用作品正面回应'],
  '资源争夺后体面': ['礼貌回复一句谢谢', '公开夸对方一直很体面', '在采访里说：“下一个资源，希望我们一起拿”'],
  '综艺互损': ['保持营业礼貌，不接招', '笑着回怼一句熟人才懂的话', '把对方旧糗事说得过于熟练'],
  '游戏互坑': ['按规则正常出牌', '坑完对方再偷偷放水', '赢了以后第一时间跑过去哄人'],
  '采访阴阳怪气': ['夸对方敬业，结束话题', '说一句表面嫌弃的夸奖', '脱口而出：“他脾气差，但我习惯了”'],
  '吵完下意识护短': ['忍住不插话', '淡淡替对方解释一句', '当场回怼主持人，忘了你们还在冷战'],
  '黑热搜后安慰': ['让工作人员陪着对方', '私下发一条语音安慰', '不顾镜头，直接坐到对方身边'],
  '事业低谷陪伴': ['回复一句“会好起来的”', '陪对方复盘到深夜', '说：“没人看也没关系，我会一直看”'],
  '直播替对方解围': ['把话题交还主持人', '自然接过问题替对方回答', '认真说：“那段日子，他已经做得很好了”'],
  '崩溃时抱住': ['叫助理过来陪伴', '留在门外等对方平复', '关掉跟拍，直接把人抱住'],
  '情侣挑战': ['选择最普通的默契题', '答出一个只有熟人才知道的答案', '在惩罚环节主动选十秒对视'],
  '情侣装争议': ['换掉其中一套造型', '穿同色但保持距离', '一起穿着情侣装走进直播间'],
  '综艺自然照顾': ['提醒助理去拿外套', '顺手把自己的外套递过去', '替对方披好外套，再低头整理领口'],
  '粉丝要求撒糖': ['笑着说今天不营业', '配合做一个安全比心', '看向对方：“他们想看什么，你来决定”'],
  '被扒旧照片': ['说照片太模糊，无法确认', '承认以前见过几次', '说出照片拍摄当天只有你们知道的细节'],
  '避嫌后重逢': ['点头打招呼后迅速离开', '擦肩时轻声问一句最近好吗', '镜头前停下脚步，等对方一起走'],
  '采访提到过去': ['说已经不记得第一次见面', '给出一个大概年份', '准确说出日期，还补一句“他也记得”'],
  '冷战却记得习惯': ['假装没看到那个小动作', '低声说一句谢谢', '把自己的饮料推过去：“你也还是喝这个”'],
  '借位吻戏': ['坚持按原定借位拍摄', '拍完后笑着问对方紧不紧张', '同意真实角度，花絮镜头还没关'],
  '同框路透': ['分别上车，避免同框', '隔着一步距离并肩走', '替对方挡住代拍镜头，再一起上车'],
  '杀青宴同车': ['让助理另叫一辆车', '坐同一辆车但分开下车', '深夜同车离开，还替对方拉开车门'],
  '双人舞台': ['严格按照编舞完成', '副歌时多停留一秒对视', 'ending pose 临时改成贴近耳语'],
  '演唱会对视': ['按舞台动线走位', '在人群里看向对方一次', '隔着全场径直走到对方面前'],
  '练习室站位变化': ['休息时刻意拉开距离', '递水后自然站在旁边', '镜子里一直看着对方练舞'],
  '直播忘关麦': ['立刻切断连线', '压低声音提醒对方关麦', '忘记镜头还在，叫出私人昵称'],
  '深夜连线': ['婉拒邀请，早点下播', '接通后聊五分钟就结束', '连麦到凌晨，聊出一堆共同回忆'],
  '同时开播': ['立刻换掉背景音乐', '笑着说只是巧合', '把镜头转向桌面，露出对方送的同款摆件'],
  '同组训练': ['按计划完成自己的训练', '留下来帮对方卡动作', '握住对方的手，一拍一拍带着练'],
  '排名竞争': ['说大家各凭实力', '公开替对方拉一次票', '在排名公布时先抱住对方'],
  '淘汰边缘鼓励': ['说一句加油就离开', '把自己的应援物偷偷塞过去', '镜头前抱住对方：“一起出道”'],
}

const optionDelta = (level: number, optionIndex: number): Delta => {
  if (optionIndex === 0) return { cpFans: level, revenue: level * 2, heat: -level, risk: -level * 2, clarity: 4, contract: 1, pressure: -2 }
  if (optionIndex === 1) return { fans: level * 2, cpFans: level * 8, soloFans: -level, revenue: level * 6, heat: level * 5, risk: level * 2, intimacy: level * 2, clarity: -1, pressure: level }
  if (optionIndex === 2) return { fans: level * 5, cpFans: level * 18, soloFans: level * 3, revenue: level * 12, heat: level * 9, risk: level * 6, intimacy: level * 4, sincerity: level * 2, contract: -level * 2, clarity: -level * 3, pressure: level * 4 }
  return { fans: level * 8, cpFans: level * 12, soloFans: level * 6, revenue: level * 13, heat: level * 13, risk: level * 10, intimacy: level * 6, sincerity: level * 4, contract: -level * 4, clarity: -level * 6, pressure: level * 7 }
}

const makeSpecialScene = ([title, text, hot]: SpecialSeed, id: number, source: string, level = 2): Scene => ({
  id, level, title, text, location: source,
  options: (sceneOptionText[title] ?? ['保持克制，把话题交回团队', '留一点只有粉丝看得懂的暗示', '顺势给镜头一个无法忽略的名场面']).map((option, index) => ({
    text: option, tag: ['安全', '暧昧', '核弹糖'][index], delta: optionDelta(level, index), hot,
    result: index === 0 ? '你把场面稳稳收住。风险下降，但话题很快被新的热搜盖过去。' : index === 1 ? '你没有把话说满，评论区却已经开始逐帧分析。' : `${title}被完整记录下来，专属热搜迅速上升。`,
  })),
})
function getTimelineScene(game: GameState): Scene {
  const era = getEra(game.stats.cpFans)
  const pool = game.week % 2 === 0 ? cpScenes[game.profile.cpType] : identityScenes[game.profile.identity]
  const seed = pool[(game.week - 1) % pool.length]
  return makeSpecialScene(seed, 300 + game.week, game.week % 2 === 0 ? `${game.profile.cpType}临场` : `${game.profile.identity}主场`, era)
}

const romanceEvents: ActiveEvent[] = [
  { title: '深夜约会', text: '地下恋对象发来消息：今晚能不能见一面？附近已经有人认出你的车。', trace: '狗仔模糊爆料：某营业 CP 成员深夜现身餐厅，同行人身份不明。', options: [{ text: '去见 TA', delta: { sincerity: 15, risk: 15, intimacy: -5, pressure: -8 }, exposure: 18 }, { text: '拒绝', delta: { sincerity: -5, risk: -5, pressure: 10 }, exposure: -4 }, { text: '让经纪人打掩护', delta: { risk: 5, revenue: -18, pressure: 4 }, exposure: 6 }] },
  { title: '聊天记录泄露风险', text: '营销号放出一张打码聊天截图，语气像极了你的私人账号。', trace: '营销号暗示：聊天截图真实性未知，但时间线和行程疑似吻合。', options: [{ text: '立刻删记录', delta: { risk: -10, sincerity: -5 }, exposure: -10 }, { text: '装作没事', delta: { risk: 15 }, exposure: 12 }, { text: '顺势营业转移视线', delta: { heat: 10, risk: 5, cpFans: 10 }, exposure: 5 }] },
  { title: '地下恋对象想公开', text: 'TA 问你：我们还要这样躲多久？你必须给出一个答案。', trace: '吃瓜路人：最近总觉得某位艺人的私人状态不太对，有点故事。', options: [{ text: '公开', delta: { risk: 32, soloFans: 16, cpFans: -22, sincerity: 18 }, exposure: 34 }, { text: '拒绝', delta: { sincerity: -15, risk: -5, pressure: 12 }, exposure: -5 }, { text: '再等等', delta: { sincerity: 5, risk: 10 }, exposure: 9 }] },
  { title: '营业对象吃醋', text: '营业对象察觉你最近总在回避视线。收工后，TA 第一次主动问起你的私人行程。', trace: 'CP 粉观察：他们这周氛围有点奇怪，不会真的吵架了吧？', options: [{ text: '解释', delta: { intimacy: 5, risk: 5 }, exposure: 3 }, { text: '敷衍', delta: { intimacy: -15, contract: -12, pressure: 8 } }, { text: '反问 TA 是不是在意', delta: { sincerity: 10, intimacy: 4, risk: 6 }, exposure: 4 }] },
  { title: '情侣同款被扒', text: '粉丝把你和地下恋对象最近的照片拼在一起，同款物品已经开始扩散。', trace: '营销号爆料：有网友发现疑似情侣同款，工作室暂未回应。', options: [{ text: '立刻换掉', delta: { risk: -10, sincerity: -5 }, exposure: -8 }, { text: '说是品牌方安排', delta: { heat: 5, risk: 5 }, exposure: 4 }, { text: '故意放任发酵', delta: { heat: 20, risk: 20, soloFans: 10 }, exposure: 18 }] },
  { title: '节日陪谁过', text: '节日前夜，两边都在等你的回复：一个是营业安排，一个是不能见光的人。', trace: '经纪人警告：节日期间狗仔会加班，任何私人行程都必须提前报备。', options: [{ text: '陪营业对象', delta: { cpFans: 15, intimacy: 10, sincerity: -10 } }, { text: '陪地下恋对象', delta: { sincerity: 15, risk: 15, cpFans: -10 }, exposure: 15 }, { text: '独自营业', delta: { heat: 10, pressure: 10 } }] },
] as const
const eraIncidents: Record<EraId, ActiveEvent[]> = {
  1: [
    { title: '第一个 CP 超话建立', text: '一个只有 37 人签到的小超话出现了。管理员私信问你们会不会偶尔来看。', trace: 'CP 粉日记：今天，我们终于有自己的小超话了。', options: [{ text: '悄悄点赞一条帖子', delta: { cpFans: 12, heat: 3, intimacy: 2 } }, { text: '保持距离，让粉丝自然生长', delta: { cpFans: 6, risk: -2, clarity: 3 } }] },
    { title: '直播连麦翻车', text: '小直播里，你不小心叫出了对方私下的称呼。在线人数突然翻倍。', trace: '小范围热帖：新人 CP 直播叫错昵称，谁录屏了？', options: [{ text: '笑着圆回去', delta: { cpFans: 14, heat: 7, risk: 3 } }, { text: '假装网络卡顿', delta: { cpFans: 5, risk: -2, heat: 2 } }] },
  ],
  2: [
    { title: '品牌要求营业', text: '第一次有品牌正式提需求：直播结尾能不能再甜一点？', trace: '品牌官博：今晚直播有惊喜，记得来看。', options: [{ text: '接下需求', delta: { cpFans: 22, revenue: 35, heat: 10, risk: 6 } }, { text: '只做安全互动', delta: { cpFans: 12, revenue: 18, risk: -2 } }] },
    { title: '对家 CP 买热搜', text: '同期对家突然冲上热搜，营销号开始比较两对 CP 的糖点质量。', trace: '营销号：新人 CP 混战，谁才是今年最有潜力的一对？', options: [{ text: '放一张双人自拍迎战', delta: { cpFans: 28, heat: 15, risk: 8 } }, { text: '不跟，稳住自己的节奏', delta: { cpFans: 10, risk: -4, clarity: 4 } }] },
  ],
  3: [
    { title: '代拍围堵', text: '活动结束后，几十台镜头堵在出口。对方险些被人群推倒。', trace: '热帖：代拍围堵现场，他第一反应是护住对方。', options: [{ text: '伸手护住对方', delta: { cpFans: 38, heat: 18, intimacy: 8, risk: 10 } }, { text: '让保安迅速清场', delta: { cpFans: 12, risk: -5, pressure: -3 } }] },
    { title: '粉圈大战', text: '唯粉和 CP 粉因为一条物料吵上热搜，公司要求你立刻决定是否降温。', trace: '广场观察：粉圈大战升级，双方工作室还没有回应。', options: [{ text: '放单人物料安抚唯粉', delta: { soloFans: 20, cpFans: -8, risk: -10 } }, { text: '继续发双人物料', delta: { cpFans: 32, soloFans: 16, heat: 16, risk: 14 } }] },
  ],
  4: [
    { title: '狗仔长期跟拍', text: '经纪人确认有狗仔连续三天跟车。顶流没有侥幸，你必须马上决定。', trace: '营销号预告：本周或有顶流艺人私人行程大瓜。', options: [{ text: '暂停私人行程', delta: { risk: -15, pressure: 12, sincerity: -5 }, exposure: -12 }, { text: '花钱压下消息', delta: { revenue: -45, risk: -8, pressure: 5 }, exposure: -7 }] },
    { title: '品牌施压', text: '高层希望你们继续捆绑三年，对方却沉默了很久。', trace: '业内消息：顶流 CP 新一轮合约谈判并不顺利。', options: [{ text: '续约，先守住项目', delta: { revenue: 80, contract: 18, intimacy: -6, pressure: 12 } }, { text: '尊重对方，重新谈条件', delta: { revenue: -20, contract: -6, intimacy: 12, sincerity: 8 } }] },
  ],
}
function getIncident(game: GameState): ActiveEvent {
  if (getEra(game.stats.cpFans) === 4 && game.romance && game.week % 2 === 0) return romanceEvents[game.week % romanceEvents.length]
  const pool = eraIncidents[getEra(game.stats.cpFans)]
  return pool[(game.week - 1) % pool.length]
}

function clampStats(stats: Stats): Stats {
  return Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, Math.min(k === 'revenue' || k === 'fans' || k === 'cpFans' || k === 'soloFans' || k === 'passerFans' ? 9999 : 100, Math.max(0, Math.round(v)))])) as Stats
}
function addDelta(stats: Stats, delta: Delta): Stats {
  const next = { ...stats }
  Object.entries(delta).forEach(([key, value]) => { next[key as StatKey] += value ?? 0 })
  next.fans = next.cpFans + next.soloFans + next.passerFans
  return clampStats(next)
}
function StartScreen({ onStart, openArchive }: { onStart: (profile: { role: string; cpType: string; identity: string }) => void; openArchive: () => void }) {
  const [role, setRole] = useState('不固定'); const [cpType, setCpType] = useState('双强'); const [identity, setIdentity] = useState('演员')
  return <main className="relative min-h-screen overflow-hidden px-5 py-10 md:px-10">
    <Background />
    <div className="relative mx-auto max-w-6xl">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-3"><Logo /><div className="flex items-center gap-2"><button onClick={openArchive} className="glass flex items-center gap-2 rounded-full px-4 py-2 text-xs text-white/60 hover:text-white"><Archive size={14}/> CP 档案馆</button><span className="rounded-full border border-pink-400/30 bg-pink-500/10 px-4 py-2 text-xs tracking-[.25em] text-pink-200">STARLINK ENTERTAINMENT</span></div></header>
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

function GameDashboard({ game, setGame, choosePlan, chooseActivity, chooseIncident, toSocial, reset, openArchive }: GameProps) {
  const era = getEra(game.stats.cpFans)
  return <main className="relative min-h-screen overflow-hidden px-4 py-5 md:px-7"><Background />
    <div className="relative mx-auto max-w-[1540px]">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4"><Logo /><div className="flex gap-2"><Badge>WEEK {game.week}</Badge><button onClick={openArchive} className="glass flex items-center gap-2 rounded-xl px-3 text-xs text-white/60 hover:text-white"><Archive size={16}/> CP 档案馆</button><button onClick={reset} className="glass rounded-xl p-2.5 text-white/55 hover:text-white" title="重新开始"><RotateCcw size={17}/></button></div></header>
      <div className="grid gap-4 xl:grid-cols-[310px_minmax(0,1fr)_280px]">
        <StatsPanel stats={game.stats} lastDelta={game.lastDelta} />
        <section className="space-y-4">
          <EraHeader game={game} era={era}/>
          <FlowSteps flow={game.flow}/>
          {game.flow === 'briefing' && <WeeklyBriefing game={game} onChoose={choosePlan}/>}
          {game.flow === 'activity' && <StoryChoiceCard scene={getTimelineScene(game)} onChoose={chooseActivity} result={game.feedback} />}
          {game.flow === 'incident' && <IncidentCard event={game.currentIncident ?? getIncident(game)} onChoose={chooseIncident}/>}
          {game.flow === 'ready' && <div className="glass rise flex min-h-[360px] flex-col items-center justify-center rounded-3xl p-10 text-center"><Smartphone size={54} className="mb-5 text-pink-300"/><h2 className="text-3xl font-black">本周舆论正在发酵</h2><p className="mt-3 max-w-md text-sm leading-7 text-white/50">方案已经执行，突发事件也处理完了。打开手机，看看这一周留下了什么痕迹。</p><button onClick={toSocial} className="mt-8 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-7 py-4 font-bold">查看本周舆论反馈 <ChevronRight size={18}/></button></div>}
          <SecretPanel game={game} setGame={setGame}/>
          <DebugPanel logs={game.balanceLogs}/>
        </section>
        <BarragePanel />
      </div>
    </div>
  </main>
}
function DebugPanel({ logs }: { logs: BalanceLog[] }) {
  const [open, setOpen] = useState(false); const recent = logs.slice(-9)
  return <section className="glass rounded-2xl p-4"><button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-left"><div><p className="text-xs font-bold tracking-wider text-emerald-300">BALANCE DEBUG / 数值来源</p><p className="mt-1 text-[10px] text-white/30">开发调平面板 · 最近 {recent.length} 条记录</p></div><ChevronRight size={16} className={`transition ${open ? 'rotate-90' : ''}`}/></button>{open && <div className="mt-3 space-y-2">{recent.length ? recent.map((log, index) => <div key={`${log.week}-${log.source}-${index}`} className="rounded-xl border border-white/[.06] bg-black/20 p-3"><p className="text-[11px] font-bold text-white/70">W{log.week} · {log.source}</p><p className="mt-1 text-[10px] leading-5 text-white/40">{debugDelta(log.delta)}</p></div>) : <p className="text-xs text-white/30">完成本周方案后，这里会记录每一步变化。</p>}</div>}</section>
}
function debugDelta(delta: Delta) { return Object.entries(delta).filter(([,value]) => value).map(([key,value]) => `${statMeta[key as StatKey][0]} ${Number(value) > 0 ? '+' : ''}${value}`).join(' · ') || '无数值变化' }

function EraHeader({ game, era }: { game: GameState; era: EraId }) {
  const current = eras[era]; const nextTarget = era === 1 ? 50 : era === 2 ? 200 : era === 3 ? 500 : null
  return <section className="glass overflow-hidden rounded-2xl"><div className="bg-gradient-to-r from-pink-500/15 via-purple-500/10 to-transparent px-5 py-4"><div className="flex items-center justify-between gap-3"><div><p className="text-xs tracking-[.25em] text-pink-300">ERA {era} / 4 · {game.profile.identity} · {game.profile.cpType}</p><h2 className="mt-1 text-xl font-black">{current.name}</h2></div><Badge>{current.range}</Badge></div><p className="mt-2 text-xs leading-5 text-white/45">{current.subtitle}</p>{nextTarget && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-purple-500" style={{ width: `${Math.min(100, game.stats.cpFans / nextTarget * 100)}%` }}/></div>}</div><div className="flex flex-wrap gap-2 px-5 py-3">{current.resources.map(resource => <span key={resource} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] text-white/55">{resource}</span>)}</div></section>
}
function FlowSteps({ flow }: { flow: Flow }) {
  const steps: [Flow, string][] = [['briefing','本周局势'],['activity','活动过程'],['incident','突发事件'],['ready','舆论发酵']]
  const index = steps.findIndex(([key]) => key === flow)
  return <div className="glass flex items-center justify-between rounded-2xl px-4 py-3">{steps.map(([key,label], i) => <div key={key} className={`flex items-center gap-1 text-[11px] ${i <= index ? 'text-pink-200' : 'text-white/30'}`}>{i < index ? <CheckCircle2 size={14}/> : <span className="flex h-4 w-4 items-center justify-center rounded-full border border-current text-[9px]">{i + 1}</span>}{label}</div>)}</div>
}
function WeeklyBriefing({ game, onChoose }: { game: GameState; onChoose: (plan: Plan) => void }) {
  const era = getEra(game.stats.cpFans); const current = eras[era]
  return <section className="glass rise rounded-3xl p-6 md:p-8"><p className="text-xs tracking-[.35em] text-pink-300">WEEK {game.week} / 本周局势</p><h2 className="mt-3 text-3xl font-black">{current.name}作战会议</h2><p className="mt-4 leading-8 text-white/60">{current.situation}</p><div className="mt-7 grid gap-3">{timelinePlans[era].map(plan => <button key={plan.title} onClick={() => onChoose(plan)} className="neon-border rounded-2xl border border-white/10 bg-white/[.045] p-4 text-left transition duration-300"><div className="flex items-center justify-between gap-3"><span className="font-bold text-white/90">{plan.title}</span><RiskTag tag={plan.tag}/></div><p className="mt-2 text-xs leading-5 text-white/45">{plan.desc}</p><p className="mt-3 text-[10px] tracking-wider text-pink-300">{plan.resource}</p></button>)}</div></section>
}
function IncidentCard({ event, onChoose }: { event: ActiveEvent; onChoose: (option: EventOption) => void }) {
  return <section className="glass pulse-red rise rounded-3xl border-red-500/30 p-6 md:p-8"><AlertTriangle size={30} className="text-red-400"/><p className="mt-5 text-xs tracking-[.35em] text-red-300">UNEXPECTED INCIDENT / 突发事件</p><h2 className="mt-3 text-3xl font-black">{event.title}</h2><p className="mt-4 leading-8 text-white/60">{event.text}</p><div className="mt-7 grid gap-3">{event.options.map(option => <button key={option.text} onClick={() => onChoose(option)} className="flex items-center justify-between rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-left text-sm font-bold transition hover:border-red-300/60 hover:bg-red-500/20">{option.text}<ChevronRight size={16}/></button>)}</div></section>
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
    <StatGroup title="粉丝结构" subtitle="决定项目基本盘" keys={['cpFans', 'soloFans', 'passerFans', 'fans']} stats={stats} lastDelta={lastDelta}/>
    <StatGroup title="核心状态" subtitle={`商业等级 · ${commercialLevel(stats.revenue)}`} keys={['heat', 'risk', 'intimacy', 'sincerity']} stats={stats} lastDelta={lastDelta}/>
  </aside>
}
const publicTips: Partial<Record<StatKey, string>> = { cpFans: '嗑 CP 的核心粉丝', soloFans: '只支持个人的粉丝', passerFans: '被热搜吸引的路人', fans: '三类粉丝的总量', heat: '出圈与热搜能力', risk: '舆论与曝光压力', intimacy: '配合度与关系稳定', sincerity: '假戏真做的程度' }
function StatGroup({ title, subtitle, keys, stats, lastDelta }: { title: string; subtitle: string; keys: StatKey[]; stats: Stats; lastDelta: Delta }) {
  return <section className="glass rounded-2xl p-4"><div className="mb-3 flex items-center gap-2"><BarChart3 size={16} className="text-pink-300"/><div><p className="text-sm font-bold">{title}</p><p className="text-[10px] text-white/35">{subtitle}</p></div></div><div className="space-y-2">{keys.map(key => { const [label, unit, Icon] = statMeta[key]; const delta = key === 'fans' ? (lastDelta.cpFans ?? 0) + (lastDelta.soloFans ?? 0) + (lastDelta.passerFans ?? 0) : lastDelta[key]; return <div key={key} className="relative rounded-xl border border-white/[.07] bg-white/[.035] p-3"><div className="flex items-center gap-2"><Icon size={14} className={key === 'risk' ? 'text-red-300' : 'text-pink-300'}/><p className="text-xs text-white/60">{label}</p><p className="ml-auto font-bold">{stats[key]}<span className="ml-1 text-[10px] text-white/35">{unit}</span></p>{delta ? <span key={`${key}-${stats[key]}`} className={`float-up absolute right-2 top-0 text-xs font-bold ${delta > 0 ? 'text-emerald-300' : 'text-red-300'}`}>{delta > 0 ? '+' : ''}{delta}</span> : null}</div><p className="mt-1 text-[10px] text-white/30">{publicTips[key]}</p></div>})}</div></section>
}

function BarragePanel() { const all = [...barrage, ...barrage]; return <aside className="glass hidden h-[690px] overflow-hidden rounded-2xl p-4 xl:block"><div className="mb-4 flex items-center gap-2 text-sm font-bold"><MessageCircle size={17} className="text-purple-300"/> 实时舆论</div><div className="relative h-full overflow-hidden"><div className="marquee space-y-3">{all.map((text, i) => <div key={i} className={`rounded-xl border p-3 text-xs leading-5 ${i % 3 === 0 ? 'border-pink-400/20 bg-pink-500/10 text-pink-100' : 'border-white/[.06] bg-white/[.035] text-white/55'}`}><span className="mr-2 text-white/25">@{['超话巡逻员', '路人甲', '事业粉在线', '嗑学家'][i % 4]}</span>{text}</div>)}</div></div></aside> }

function SecretPanel({ game, setGame }: { game: GameState; setGame: (g: GameState) => void }) {
  if (getEra(game.stats.cpFans) < 4) return <div className="glass rounded-2xl p-4"><div className="flex items-center gap-2 text-sm font-bold text-white/45"><LockKeyhole size={15}/> 顶流期隐藏支线</div><p className="mt-2 text-xs leading-5 text-white/30">地下恋、嫂子线与单飞诱惑将在 CP 粉达到 500 万后解锁。</p></div>
  if (game.romance) return <div className="glass rounded-2xl border-red-500/20 p-4"><div className="flex items-center gap-2 text-sm font-bold text-red-300"><BellRing size={16}/> 地下恋情：{game.romance}</div><p className="mt-2 text-xs leading-5 text-white/45">隐秘关系正在持续。曝光风险正在后台累积，经纪人会持续关注你的私人行程。</p></div>
  return <div className="glass rounded-2xl p-4"><div className="flex items-center justify-between gap-4"><div><p className="text-sm font-bold text-pink-200">隐藏支线已解锁</p><p className="mt-1 text-xs text-white/40">不同对象有不同收益与曝光代价。</p></div><select onChange={e => e.target.value && setGame(beginRomance(game, e.target.value as Romance))} defaultValue="" className="rounded-xl border border-pink-400/20 bg-[#171221] px-3 py-2 text-xs text-pink-100"><option value="" disabled>触发地下恋</option>{['营业对象', '圈外恋人', '对家艺人', '前任', '工作人员'].map(v => <option key={v}>{v}</option>)}</select></div></div>
}

function WeeklySocialPhone({ game, next }: { game: GameState; next: () => void }) {
  const delta = game.weekDelta; const hots = game.weekMoments.slice(-4).map(m => m.hot); const highRisk = game.weekMoments.some(m => m.tag === '高危' || m.tag === '核弹糖' || m.tag === '塌房预警'); const avoided = game.weekMoments.filter(m => m.tag === '安全' || m.tag === '稳健').length >= 1; const era = getEra(game.stats.cpFans)
  return <main className="relative min-h-screen overflow-hidden px-4 py-7"><Background /><div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[.75fr_1.25fr]">
    <section><Logo/><p className="mt-14 text-xs tracking-[.35em] text-pink-300">WEEKLY PUBLIC OPINION REPORT</p><h1 className="mt-4 text-4xl font-black leading-tight md:text-6xl">热搜不是结果。<br/><span className="bg-gradient-to-r from-pink-300 to-purple-400 bg-clip-text text-transparent">是下一周的筹码。</span></h1><p className="mt-5 max-w-md text-sm leading-7 text-white/50">每一次营业，都有人嗑到失眠，也有人连夜脱粉。经纪公司已生成本周舆论简报。</p>
      <button onClick={next} className="mt-8 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-4 font-bold">确认周报，进入下一周 <ArrowRight size={17}/></button></section>
    <div className="mx-auto w-full max-w-[430px] rounded-[42px] border border-white/20 bg-black p-3 shadow-[0_0_80px_rgba(168,85,247,.24)]">
      <div className="h-[760px] overflow-y-auto rounded-[31px] bg-[#10101a]">
        <div className="sticky top-0 z-10 border-b border-white/10 bg-[#161222]/90 px-5 pb-4 pt-5 backdrop-blur-xl"><div className="mb-5 flex items-center justify-between text-[10px] text-white/45"><span>09:41</span><span>● ● ●</span></div><p className="text-xs tracking-[.25em] text-pink-300">WEEK {game.week} REPORT</p><div className="mt-3 flex items-end justify-between"><div><p className="text-2xl font-black">本周热度 {Math.min(5, Math.max(1, Math.ceil(game.stats.heat / 20)))} 星</p><p className="mt-1 text-xs text-white/40">CP 排名 TOP {Math.max(1, 12 - Math.floor(game.stats.heat / 10))}</p></div><Flame className="text-red-400" fill="currentColor"/></div></div>
        <div className="space-y-3 p-3">
          <PhoneCard title={`时代进度 · ${eras[era].name}`} icon={<Trophy size={15} className="text-amber-300"/>}><p className="text-xs leading-5 text-white/55">{eras[era].subtitle}</p><p className="mt-2 text-[11px] text-pink-300">当前目标：{eras[era].target}</p></PhoneCard>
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

function EndingScreen({ game, ending, reset }: { game: GameState; ending: Ending; reset: () => void }) {
  return <main className="relative min-h-screen overflow-hidden px-5 py-10"><Background/><div className="relative mx-auto max-w-5xl"><Logo/><section className="glass mt-10 overflow-hidden rounded-[32px]"><div className={`px-7 py-10 md:px-12 ${ending.tone}`}><p className="text-xs tracking-[.35em] text-white/60">ENTERTAINMENT BREAKING NEWS</p><h1 className="mt-5 text-4xl font-black md:text-6xl">{ending.title}</h1><p className="mt-5 max-w-2xl leading-7 text-white/65">{ending.copy}</p></div><div className="grid gap-7 p-7 md:grid-cols-2 md:p-12"><div><h3 className="mb-4 font-bold">最终数值</h3><div className="grid grid-cols-3 gap-2">{(['cpFans','soloFans','passerFans','fans','heat','risk','intimacy','sincerity'] as StatKey[]).map(k => <div key={k} className="rounded-xl bg-white/5 p-3"><p className="text-[10px] text-white/40">{statMeta[k][0]}</p><p className="mt-1 font-bold">{game.stats[k]}<span className="text-[10px] text-white/30">{statMeta[k][1]}</span></p></div>)}<div className="rounded-xl bg-amber-500/10 p-3"><p className="text-[10px] text-amber-200/50">商业等级</p><p className="mt-1 text-xs font-bold text-amber-200">{commercialLevel(game.stats.revenue)}</p></div></div></div><div><h3 className="mb-4 font-bold">名场面 TOP 3</h3><div className="space-y-2">{game.moments.slice(-3).reverse().map((m,i) => <div key={m.title+i} className="rounded-xl bg-pink-500/10 p-3 text-sm text-pink-100"><span className="mr-3 text-pink-400">0{i+1}</span>{m.title}</div>)}</div></div><div className="md:col-span-2"><p className="text-xs tracking-[.25em] text-white/35">粉丝最终评价</p><p className="mt-3 text-xl font-bold text-pink-200">“{ending.title.includes('塌房') ? '原来所有真情实感，最后都成了互联网考古素材。' : '这一季内娱连续剧，我愿意追到大结局。'}”</p></div><button onClick={reset} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-4 font-bold"><RotateCcw size={17}/> 重新开始</button></div></section></div></main>
}

type EventOption = { text: string; delta: Delta; exposed?: boolean; unlink?: boolean; exposure?: number }
type ActiveEvent = { title: string; text: string; trace?: string; options: readonly EventOption[] }
type GameState = { page: Page; week: number; choice: number; flow: Flow; selectedPlan: Plan | null; currentIncident: ActiveEvent | null; unlockedEras: EraId[]; avoidanceWeeks: number; balanceLogs: BalanceLog[]; stats: Stats; profile: { role: string; cpType: string; identity: string }; moments: Moment[]; weekMoments: Moment[]; weekDelta: Delta; lastDelta: Delta; feedback: string; romance: Romance; exposure: number; weekTraces: string[]; exposed: boolean; unlinked: boolean; ending: Ending | null; event: ActiveEvent | null }
type GameProps = { game: GameState; setGame: (g: GameState) => void; choosePlan: (plan: Plan) => void; chooseActivity: (o: Option) => void; chooseIncident: (o: EventOption) => void; toSocial: () => void; reset: () => void; openArchive: () => void }
const emptyDelta: Delta = {}

function createGame(profile = { role: '不固定', cpType: '双强', identity: '演员' }): GameState { return { page: 'start', week: 1, choice: 0, flow: 'briefing', selectedPlan: null, currentIncident: null, unlockedEras: [1], avoidanceWeeks: 0, balanceLogs: [], stats: initialStats, profile, moments: [], weekMoments: [], weekDelta: {}, lastDelta: {}, feedback: '', romance: null, exposure: 0, weekTraces: [], exposed: false, unlinked: false, ending: null, event: null } }
function restoreGame(saved: string | null): GameState {
  if (!saved) return createGame()
  try {
    const game = JSON.parse(saved) as Partial<GameState>
    const fallback = createGame(game.profile)
    return { ...fallback, ...game, flow: game.flow ?? 'briefing', selectedPlan: game.selectedPlan ?? null, currentIncident: game.currentIncident ?? null, unlockedEras: game.unlockedEras ?? [getEra(game.stats?.cpFans ?? fallback.stats.cpFans)], avoidanceWeeks: game.avoidanceWeeks ?? 0, balanceLogs: game.balanceLogs ?? [], stats: { ...fallback.stats, ...game.stats }, exposure: game.exposure ?? 0, weekTraces: game.weekTraces ?? [] }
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
  if (game.week >= 6 && getEra(s.cpFans) >= 3 && s.soloFans > s.cpFans * 1.15) return { title: '唯粉反噬，CP 梦碎', copy: '广场争吵最终压过了所有糖点。捆绑标签成为双方粉丝最不愿再提起的过去。', tone: 'bg-gradient-to-r from-blue-900/70 to-black' }
  if (game.unlockedEras.includes(4) && game.avoidanceWeeks < 5 && s.cpFans >= 500 && commercialLevel(s.revenue) === '顶流 CP' && s.cpFans >= s.soloFans && s.risk < 80 && s.intimacy > 50) return s.sincerity > 80 && s.intimacy > 80 ? { title: '假戏真做，全网疯嗑', copy: '合约之外的眼神终于不再需要解释。你们拿到了事业，也悄悄拿到了比热搜更珍贵的东西。', tone: 'bg-gradient-to-r from-pink-800/80 to-purple-900/70' } : { title: '娱乐圈传说', copy: '从无人问津的直播间，到人人等待的国际活动，你们守住了顶流位置，也写下了一代人的追更记忆。', tone: 'bg-gradient-to-r from-purple-800/80 to-pink-800/70' }
  if (force) {
    const era = getEra(s.cpFans)
    if (era === 3 || era === 4) return { title: '年度最热 CP', copy: '你们没有走到传说的最后一页，但已经成为这一年最难忘的娱乐圈故事。', tone: 'bg-gradient-to-r from-purple-900/80 to-black' }
    if (era === 2) return { title: '十八线逆袭', copy: '从没有姓名的小超话起步，你们终于拥有了一群愿意留下的人。下一次，或许能走得更远。', tone: 'bg-gradient-to-r from-pink-900/70 to-black' }
    return { title: '热度散场，最终糊掉', copy: '并不是每一对营业 CP 都能等到爆款。项目安静结束，只剩少数老粉还记得那些片段。', tone: 'bg-gradient-to-r from-slate-800 to-black' }
  }
  return null
}

function identityGrowth(identity: string, delta: Delta): Delta {
  const next = { ...delta }
  if (identity === '演员') { next.heat = Math.round((next.heat ?? 0) * .9); next.revenue = Math.round((next.revenue ?? 0) * .9); if ((next.cpFans ?? 0) > 0) next.passerFans = (next.passerFans ?? 0) + 2 }
  if (identity === '爱豆') { next.cpFans = Math.round((next.cpFans ?? 0) * 1.25); next.soloFans = Math.round((next.soloFans ?? 0) * 1.35); next.risk = Math.round((next.risk ?? 0) * 1.15) }
  if (identity === '主播') { next.revenue = Math.round((next.revenue ?? 0) * 1.35); next.heat = Math.round((next.heat ?? 0) * 1.2); next.risk = (next.risk ?? 0) + 2 }
  if (identity === '选秀新人') { next.cpFans = Math.round((next.cpFans ?? 0) * 1.2); next.intimacy = Math.round((next.intimacy ?? 0) * 1.35); next.sincerity = Math.round((next.sincerity ?? 0) * 1.35); next.pressure = (next.pressure ?? 0) + 3 }
  return next
}
function progressionGrowth(game: GameState, delta: Delta): Delta {
  const next = cpStyleGrowth(game.profile.cpType, identityGrowth(game.profile.identity, delta))
  const bonus = [1, 1.06, 1.12, 1.18, 1.24][commercialLevels.indexOf(commercialLevel(game.stats.revenue))]
  if ((next.cpFans ?? 0) > 0) next.cpFans = Math.round((next.cpFans ?? 0) * bonus)
  if ((next.heat ?? 0) > 0) next.passerFans = (next.passerFans ?? 0) + Math.max(1, Math.round((next.heat ?? 0) / 8))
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
    '营业对象': { delta: { sincerity: 16, intimacy: 14, heat: 12, risk: 12, pressure: -8 }, exposure: 12, trace: 'CP 粉观察：最近的眼神越来越不像演的。' },
    '圈外恋人': { delta: { sincerity: 10, heat: 8, pressure: -12, risk: 8 }, exposure: 8, trace: '营销号暗示：某艺人私人行程出现神秘素人。' },
    '对家艺人': { delta: { sincerity: 8, heat: 18, risk: 18, cpFans: -12 }, exposure: 18, trace: '狗仔预告：两位看似毫无交集的艺人，私下关系并不简单。' },
    '前任': { delta: { sincerity: 14, heat: 14, risk: 16, pressure: 5 }, exposure: 18, trace: '网友考古：旧照片时间线疑似出现同一个人。' },
    '工作人员': { delta: { sincerity: 8, heat: 12, risk: 25, soloFans: 8 }, exposure: 30, trace: '匿名爆料：某艺人与身边工作人员关系过近。' },
  }
  if (!romance) return game
  const effect = effects[romance]
  return { ...game, romance, stats: addDelta(game.stats, effect.delta), exposure: game.exposure + effect.exposure, weekTraces: [...game.weekTraces, effect.trace], balanceLogs: [...game.balanceLogs, { week: game.week, source: `地下恋 · ${romance}`, delta: effect.delta }] }
}

function App() {
  const [game, setGame] = useState<GameState>(() => restoreGame(localStorage.getItem('cp-simulator-save')))
  const [archive, setArchive] = useState<ArchiveData>(() => { try { return { ...emptyArchive, ...JSON.parse(localStorage.getItem('cp-simulator-archive') ?? '{}') } } catch { return emptyArchive } })
  const [archiveOpen, setArchiveOpen] = useState(false)
  useEffect(() => { localStorage.setItem('cp-simulator-save', JSON.stringify(game)) }, [game])
  useEffect(() => {
    const hottest = game.weekMoments.reduce((best, item) => (item.delta.heat ?? 0) > (best.delta.heat ?? 0) ? item : best, game.weekMoments[0] ?? { title: '', hot: archive.hottestTopic, delta: { heat: archive.hottestHeat } })
    const next = { ...archive, highestCpFans: Math.max(archive.highestCpFans, game.stats.cpFans), hottestTopic: (hottest.delta.heat ?? 0) > archive.hottestHeat ? hottest.hot : archive.hottestTopic, hottestHeat: Math.max(archive.hottestHeat, hottest.delta.heat ?? 0), romances: game.romance && !archive.romances.includes(game.romance) ? [...archive.romances, game.romance] : archive.romances, endings: game.ending && !archive.endings.includes(game.ending.title) ? [...archive.endings, game.ending.title] : archive.endings, bestEnding: game.ending?.title ?? archive.bestEnding }
    if (JSON.stringify(next) !== JSON.stringify(archive)) setArchive(next)
  }, [game, archive])
  useEffect(() => { localStorage.setItem('cp-simulator-archive', JSON.stringify(archive)) }, [archive])
  const reset = () => { localStorage.removeItem('cp-simulator-save'); setGame(createGame()) }
  const start = (profile: GameState['profile']) => setGame({ ...createGame(profile), page: 'game' })
  const choosePlan = (plan: Plan) => {
    const delta = progressionGrowth(game, plan.delta); const moment = { title: plan.title, hot: plan.hot, delta, tag: plan.tag, source: plan.resource }
    setGame({ ...game, selectedPlan: plan, flow: 'activity', stats: addDelta(game.stats, delta), lastDelta: delta, weekDelta: mergeDelta(game.weekDelta, delta), moments: [...game.moments, moment], weekMoments: [...game.weekMoments, moment], balanceLogs: [...game.balanceLogs, { week: game.week, source: `营业方案 · ${plan.title}`, delta }] })
  }
  const chooseActivity = (option: Option) => {
    const scene = getTimelineScene(game); const delta = progressionGrowth(game, option.delta); const moment = { title: scene.title, hot: option.hot, delta, tag: option.tag, source: scene.location }
    setGame({ ...game, flow: 'incident', currentIncident: getIncident({ ...game, stats: addDelta(game.stats, delta) }), stats: addDelta(game.stats, delta), lastDelta: delta, weekDelta: mergeDelta(game.weekDelta, delta), moments: [...game.moments, moment], weekMoments: [...game.weekMoments, moment], balanceLogs: [...game.balanceLogs, { week: game.week, source: `临场回应 · ${option.tag}`, delta }], feedback: '' })
  }
  const chooseIncident = (option: EventOption) => setGame(g => { const delta = progressionGrowth(g, option.delta); return { ...g, flow: 'ready', stats: addDelta(g.stats, delta), lastDelta: delta, weekDelta: mergeDelta(g.weekDelta, delta), balanceLogs: [...g.balanceLogs, { week: g.week, source: `突发事件 · ${g.currentIncident?.title ?? '未知'}`, delta }], exposure: Math.max(0, g.exposure + (option.exposure ?? 0)), weekTraces: g.currentIncident?.trace ? [...g.weekTraces, g.currentIncident.trace] : g.weekTraces, exposed: g.exposed || !!option.exposed, unlinked: g.unlinked || !!option.unlink, currentIncident: null } })
  const toSocial = () => setGame({ ...game, page: 'social' })
  const next = () => { const cautiousWeek = ['安全', '口碑', '守成'].includes(game.selectedPlan?.tag ?? '') && game.weekMoments.some(moment => moment.tag === '安全'); const nextGame = { ...game, avoidanceWeeks: cautiousWeek ? game.avoidanceWeeks + 1 : game.avoidanceWeeks }; const ending = getEnding(nextGame, game.week >= 18); const era = getEra(game.stats.cpFans); const unlockedEras = game.unlockedEras.includes(era) ? game.unlockedEras : [...game.unlockedEras, era]; setGame(ending ? { ...nextGame, page: 'ending', ending } : { ...nextGame, page: 'game', week: game.week + 1, choice: 0, flow: 'briefing', selectedPlan: null, unlockedEras, weekMoments: [], weekDelta: {}, weekTraces: [], lastDelta: emptyDelta }) }
  const view = game.page === 'start' ? <StartScreen onStart={start} openArchive={() => setArchiveOpen(true)}/> : game.page === 'social' ? <WeeklySocialPhone game={game} next={next}/> : game.page === 'ending' && game.ending ? <EndingScreen game={game} ending={game.ending} reset={reset}/> : <GameDashboard game={game} setGame={setGame} choosePlan={choosePlan} chooseActivity={chooseActivity} chooseIncident={chooseIncident} toSocial={toSocial} reset={reset} openArchive={() => setArchiveOpen(true)}/>
  return <>{view}{archiveOpen && <ArchiveModal archive={archive} close={() => setArchiveOpen(false)}/>}</>
}

function ArchiveModal({ archive, close }: { archive: ArchiveData; close: () => void }) {
  const endingSlots = ['十八线逆袭', '年度最热 CP', '娱乐圈传说', '假戏真做，全网疯嗑', '解绑单飞，CP 梦碎', '爆嫂塌房，全网震荡', '热度散场，最终糊掉']
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"><section className="glass max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 md:p-8"><div className="flex items-center justify-between gap-4"><div><p className="text-xs tracking-[.35em] text-pink-300">CP ARCHIVE / 跨档案记录</p><h2 className="mt-2 text-3xl font-black">CP 档案馆</h2></div><button onClick={close} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60 hover:text-white">关闭</button></div><div className="mt-7 grid gap-3 sm:grid-cols-3"><ArchiveStat title="历史最高 CP 粉" value={`${archive.highestCpFans} 万`}/><ArchiveStat title="最火热搜" value={archive.hottestTopic}/><ArchiveStat title="最佳结局" value={archive.bestEnding}/></div><div className="mt-7"><p className="mb-3 text-sm font-bold">历史营业对象</p><div className="flex flex-wrap gap-2">{archive.romances.length ? archive.romances.map(item => <Badge key={item}>{item}</Badge>) : <p className="text-xs text-white/35">暂无地下恋记录</p>}</div></div><div className="mt-7"><p className="mb-3 text-sm font-bold">结局收集</p><div className="grid gap-2 sm:grid-cols-2">{endingSlots.map(item => { const unlocked = archive.endings.includes(item); return <div key={item} className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${unlocked ? 'border-pink-400/30 bg-pink-500/10 text-pink-100' : 'border-white/[.06] bg-white/[.03] text-white/25'}`}>{unlocked ? <Trophy size={15}/> : <LockKeyhole size={15}/>} {item}</div> })}</div></div></section></div>
}
function ArchiveStat({ title, value }: { title: string; value: string }) { return <div className="rounded-2xl border border-white/[.07] bg-white/[.04] p-4"><p className="text-[10px] tracking-wider text-white/35">{title}</p><p className="mt-2 text-sm font-bold text-pink-100">{value}</p></div> }

function Background() { return <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden bg-[#070711]"><div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-purple-700/30 blur-[100px]"/><div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-pink-700/20 blur-[120px]"/><div className="noise absolute inset-0"/></div> }
function Logo() { return <div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 shadow-[0_0_24px_rgba(219,39,119,.35)]"><Star size={19} fill="white"/></span><div><p className="font-black tracking-wider">CP 营业模拟器</p><p className="text-[10px] tracking-[.22em] text-white/35">STAR BUSINESS CONTROL</p></div></div> }
function Badge({ children }: { children: React.ReactNode }) { return <span className="rounded-full border border-pink-400/20 bg-pink-500/10 px-3 py-1 text-xs font-bold text-pink-200">{children}</span> }
function RiskTag({ tag }: { tag: string }) { return <span className={`rounded-full px-2.5 py-1 text-[10px] ${tag === '安全' ? 'bg-emerald-500/10 text-emerald-300' : tag === '暧昧' ? 'bg-pink-500/15 text-pink-300' : 'bg-red-500/15 text-red-300'}`}>{tag}</span> }
function ChoiceBlock({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) { return <div className="mb-8"><p className="font-bold">{title}</p><p className="mb-4 mt-1 text-xs text-white/40">{subtitle}</p>{children}</div> }
function SelectCard({ active, onClick, title, subtitle }: { active: boolean; onClick: () => void; title: string; subtitle: string }) { return <button onClick={onClick} className={`rounded-2xl border p-4 text-left transition ${active ? 'border-pink-400/70 bg-pink-500/15 shadow-[0_0_20px_rgba(219,39,119,.12)]' : 'border-white/10 bg-white/[.035] hover:border-white/30'}`}><p className="text-xl font-black">{title}</p><p className="mt-2 text-[10px] tracking-wider text-white/35">{subtitle}</p></button> }
function PhoneCard({ title, icon, pink, children }: { title: string; icon?: React.ReactNode; pink?: boolean; children: React.ReactNode }) { return <section className={`rounded-2xl border p-4 ${pink ? 'border-pink-400/20 bg-pink-500/10' : 'border-white/[.07] bg-white/[.035]'}`}><div className="mb-3 flex items-center gap-2 text-sm font-bold">{icon}{title}</div>{children}</section> }
function Post({ name, text }: { name: string; text: string }) { return <div className="border-b border-white/[.06] py-3 last:border-0"><p className="text-[11px] font-bold text-pink-300">@{name}</p><p className="mt-1 text-xs leading-5 text-white/60">{text}</p></div> }

export default App
