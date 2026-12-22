[![从听懂一节课，到查证每句话。打开 StudyPilot 和 LectureMate 作品页](cover.png)](https://krissirk777.github.io/ai-study-projects/)

# StudyPilot & LectureMate

**[浏览作品页](https://krissirk777.github.io/ai-study-projects/)　/　[在线试用引文校验](https://krissirk777.github.io/ai-study-projects/#lab)　/　[查看 Node.js 脚本](verify.mjs)**

听英文课时，还没搞懂上一句，老师已经讲到了下一页。复习时，AI 给出了解释，该怎么确认它引用的内容真的存在？我为这两个场景做了 LectureMate 和 StudyPilot。

两个 Windows 应用都在本机运行。这里公开了使用演示数据的产品截图、设计取舍，以及从 StudyPilot 提炼的引文校验模块。开发过程中使用了 AI 编程工具。

## StudyPilot

**学业助手**　Node.js / Ollama / Moodle

![StudyPilot 的截止时间和消息概览](StudyPilot.png)

**怎样让回答能追溯到原文？** 课件索引记录文件大小和修改时间，更新时复用未变化的解析结果。检索时按关键词找到相关片段，保留 PDF 页码或 PPTX 幻灯片号。模型只需要返回候选句编号和解读，程序负责根据编号取回原句。

**如果模型答错了呢？** 引文无法核对时，应用保留检索到的原文供用户查看。模型不可用时，检索功能仍可用。即使引文通过校验，中文解读是否准确也需要用户判断。

[试着改动引文里的一个词](https://krissirk777.github.io/ai-study-projects/#lab)

## LectureMate

**课堂助手**　Python / faster-whisper / Ollama

![示例课堂中的双语字幕与随堂提问](LectureMate.png)

**追问时，怎样避免问题跟着新字幕跑？** 选择一句字幕时锁定原文和时间点。错过一段内容时，「我走神了」先显示最近两句，再根据最近五分钟的内容生成摘要，减少等待期间错过的内容。

**长课如何整理？** 每段约 6 至 12 秒的音频在本地转写，翻译时参考课程术语。课堂内容分小节汇总，再生成整堂课的笔记。用户校对转写后，只更新受影响的小节和整课摘要。分段边界、噪声和口音仍可能影响转写。

## Node.js 引文校验

网页和 [命令行脚本](verify.mjs) 共用 [同一个校验函数](citation.mjs)。示例从桌面版逻辑改编，增加了逐条错误原因和批量处理。只需 Node.js 20 或更高版本，无需安装依赖或下载模型。

~~~sh
git clone https://github.com/KrissirK777/ai-study-projects.git
cd ai-study-projects
node --test
node verify.mjs sample.json
~~~

[示例文件](sample.json) 包含一段原文和三条待核对的引文。运行后会输出 JSON 报告，预期通过 1 条、拒绝 2 条，退出码为 1。

| 输入 | 校验结果 | 原因 |
| --- | --- | --- |
| A queue follows **first** in, first out. | 通过 | 与第 1 段原文一致 |
| A queue follows **last** in, first out. | quote_mismatch | 只改了一个词，原文中找不到这句话 |
| 引用第 3 段 | missing_source | 样本中只有第 1 段 |

**接入其他脚本**　输入文件中，`hits` 存放原文片段，`lines` 存放解读和引文。`n` 是从 1 开始的来源编号。校验时折叠空白、忽略大小写、保留标点，引文长度范围为 10 至 350 个字符。退出码 0 表示全部通过，1 表示存在被拒绝的引文，2 表示输入或读取错误。

[基础测试](citation.test.mjs) 覆盖格式异常、引文不匹配和编号错误。[边界与命令行测试](verify.test.mjs) 覆盖长度、空白、部分成功和文件读写。
