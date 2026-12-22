# StudyPilot & LectureMate

上课时，怎样跟上英文讲解？复习时，怎样找到 AI 回答所引用的课件原文？这两个 Windows 应用分别解决课堂听讲和课后学习中的问题。

| 项目 | 可以做什么 | 主要技术 |
| --- | --- | --- |
| [StudyPilot](#studypilot) | 同步作业截止时间，按问题检索课件并核对引文 | Node.js · Ollama · Moodle |
| [LectureMate](#lecturemate) | 对照双语字幕，选中原句追问，回顾最近五分钟 | Python · faster-whisper · Ollama |

[Node.js 代码节选](citation.mjs) · [测试用例](citation.test.mjs) · [本地运行测试](#nodejs)

完整应用在本机运行。这个展示仓库收录了使用演示数据的截图、实现说明和可独立运行的代码示例。两个个人项目均使用了 AI 编程工具辅助开发。

## StudyPilot

**Node.js · Ollama · PDF / PPTX / Word**

作业时间变更后，学生可以在同一处核对 Moodle 通知和截止日期。复习时，输入问题即可检索本地课件，查看带原文出处的回答。

![StudyPilot 演示数据中的截止日期与消息](StudyPilot.png)

### 如何核对 AI 的引文？

程序按文件大小和修改时间增量更新课件索引，通过关键词检索找到相关段落。模型返回原句编号和中文解读，程序按编号取回引文，过滤无效编号和无法匹配的引文。核对失败时，用户仍可查看课件片段。这一步只能验证引文出处，中文解读是否准确仍需判断。

## LectureMate

**Python · faster-whisper · Ollama**

听英文课时，遇到没听懂的一句话，可以选中对应字幕追问，老师继续讲课时也能保留问题的上下文。点击「我走神了」可回顾最近五分钟的课堂内容。

![LectureMate 示例课堂中的双语字幕与随堂提问](LectureMate.png)

本地语音识别按段转写，翻译时参考课程术语。长课先分段总结，再汇总为课堂笔记。笔记可导出为 Markdown，保留时间戳和原文，方便复习时对照。

## Node.js

用一条关于队列的英文原句作为样本，测试引文校验逻辑。有效引用会保留原句与编号。其余三个用例检查伪造引文、无效编号和格式错误的处理。

[查看引用校验函数](citation.mjs) · [查看配套测试](citation.test.mjs)

在 Node.js 20 或更高版本下，将两个文件放在同一目录，运行以下命令即可测试。无需安装模型或其他依赖。

~~~sh
node --test citation.test.mjs
~~~
