// DOM Elements
const mainInput = document.getElementById('mainInput');
const btnSend = document.getElementById('btnSend');
const layout = document.querySelector('.layout');
const sidebarToggle = document.getElementById('sidebarToggle');
const centerStage = document.getElementById('centerStage');
const contentStage = document.getElementById('contentStage');
const chatDock = document.getElementById('chatDock');
const composerBox = document.getElementById('composerBox');
const roleSelect = document.getElementById('roleSelect');
const skillMenu = document.getElementById('skillMenu');
const skillItems = document.querySelectorAll('.skill-item');

const defaultPlaceholder = "输入 “/” 唤起智能营销 Skill，或直接描述完整需求交由系统规划工作流...";
let responseTimer = null;
let loadingCounter = 0;
const strategyDemoUserMessage = `请帮我生成一个“营销策略”方案，目标平台先按头条和腾讯来做。

背景信息：
1. 新游《万象纪元》7月要冲首波拉新；
2. 总预算 30 万，首周需要快速起量；
3. 核心人群：25-35 岁，偏策略和养成用户；
4. 目标：首周 CPA 控制在 115 以内，7 日 ROI 尽量到 20%+。

请按「目标拆解 -> 预算分配 -> 账户结构 -> 素材方向 -> 执行节奏 -> 风险预警」给出可执行计划。`;
const strategyDemoReplyMarkdown = `## 已进入营销策略 Skill（平台适配版）

已识别到你的目标平台为 **头条 + 腾讯**，以下策略已按平台规则进行参数映射与内容约束校验。

---

### 一、需求摘要（解析结果）

| 字段 | 结果 |
| --- | --- |
| 产品阶段 | 新游首波拉新 |
| 总预算 | ¥300,000 |
| 核心人群 | 25-35 岁，策略/养成偏好 |
| 核心目标 | 首周 CPA <= 115，7日 ROI >= 20% |
| 营销平台 | 头条、腾讯 |

---

### 二、预算与目标拆解（首周）

| 平台 | 预算占比 | 建议预算 | 核心目标 |
| --- | --- | --- | --- |
| 头条 | 60% | ¥180,000 | 快速起量，拉高新增规模 |
| 腾讯 | 40% | ¥120,000 | 稳定转化质量，控制 CPA 波动 |

> 建议节奏：D1-D2 以探索为主，D3-D5 放量，D6-D7 优化回收。

---

### 三、账户结构建议（按平台适配）

\`\`\`text
头条：
  Campaign A（扩量）
    Adset A1（兴趣定向：策略/SLG）
    Adset A2（相似人群：历史高价值用户）
  Campaign B（控成本）
    Adset B1（高转化素材池）
    Adset B2（低成本版位）

腾讯：
  Campaign C（质量拉新）
    Adset C1（核心人群包）
    Adset C2（行为定向 + 排除已安装）
  Campaign D（回收验证）
    Adset D1（高价值素材）
\`\`\`

---

### 四、素材与文案方向（首批）

1. **痛点切入型**：强调“资源焦虑 -> 轻松成长”  
2. **策略爽感型**：展示“阵容搭配 + 反杀翻盘”  
3. **社交竞争型**：突出“联盟协作 + 赛季排名”

建议每个平台首批上新 **6-8 条素材**，并按「强钩子 / 中解释 / 强 CTA」三段式组织文案。

---

### 五、执行节奏（7天）

| 阶段 | 动作 |
| --- | --- |
| D1-D2 | 多素材并行测试，观察 CTR / CVR 早期信号 |
| D3-D5 | 保留前 30% 素材，预算向高转化 Adset 倾斜 |
| D6-D7 | 收缩低效组，聚焦 CPA 和 7日ROI 回收 |

---

### 六、风险预警与门禁

- 当日 CPA > 130：触发降预算 15%-20% 并更换素材组  
- CTR 连续 2 天下滑：优先替换首帧和标题钩子  
- 7日 ROI < 15%：暂停扩量计划，仅保留控成本结构  

**校验结果**：已通过当前平台规则检查，可作为“营销计划草案”进入执行。`;

// 动态加载逻辑见窗口挂载，将移除这段固化的广告文案回复
const skillMetaMap = {
    '营销策略': {
        className: 'pill-strategy',
        guideText: '输入产品、营销目标和预算周期，我会生成人群定向、渠道配比与出价策略。'
    },
    '广告文案': {
        className: 'pill-copy',
        guideText: '告诉我核心卖点、目标人群和语气偏好，我会生成可直接测试的多版本文案。'
    },
    '素材裂变': {
        className: 'pill-creative',
        guideText: '上传参考图或描述风格，我会按渠道尺寸批量适配并给出裂变版本建议。'
    },
    '数据归因': {
        className: 'pill-data',
        guideText: '选择产品、周期与渠道，我会汇总 ROI、转化成本与关键归因洞察。'
    },
    'AB实验': {
        className: 'pill-ab',
        guideText: '说明实验目标和计划对象，我会输出假设、变量、样本量与观测指标方案。'
    }
};

if (window.marked && typeof window.marked.setOptions === 'function') {
    window.marked.setOptions({ gfm: true, breaks: true });
}

function escapeHtml(input) {
    return String(input)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderMarkdown(mdText) {
    if (window.marked && typeof window.marked.parse === 'function') {
        return window.marked.parse(mdText);
    }
    return escapeHtml(mdText).replace(/\n/g, '<br>');
}

if (sidebarToggle && layout) {
    sidebarToggle.addEventListener('click', () => {
        const isCollapsed = layout.classList.toggle('sidebar-collapsed');
        sidebarToggle.setAttribute('aria-label', isCollapsed ? '展开侧边栏' : '收起侧边栏');
    });
}

function resetComposerState() {
    mainInput.innerHTML = '';
    mainInput.setAttribute('data-placeholder', defaultPlaceholder);
    btnSend.classList.remove('active');
    btnSend.style.background = 'var(--text-light)';
    skillMenu.style.display = 'none';
}

function enterChatMode() {
    centerStage.style.display = 'none';
    contentStage.style.display = 'block';
    chatDock.style.display = 'block';
    if (composerBox.parentElement !== chatDock) {
        chatDock.appendChild(composerBox);
    }
}

function exitChatMode() {
    chatDock.style.display = 'none';
    if (composerBox.parentElement !== centerStage) {
        centerStage.appendChild(composerBox);
    }
    centerStage.style.display = 'flex';
    contentStage.style.display = 'none';
    contentStage.innerHTML = '';
}

// Move cursor to the end of the contenteditable element
function setCursorToEnd(el) {
    el.focus();
    if (typeof window.getSelection !== "undefined" && typeof document.createRange !== "undefined") {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    }
}

// Check input for activating send button and skill menu
mainInput.addEventListener('input', () => {
    const text = mainInput.textContent || '';
    
    // Toggle active state for send button
    if (text.trim().length > 0 || mainInput.querySelector('.skill-pill')) {
        btnSend.classList.add('active');
        btnSend.style.background = 'var(--btn-primary)';
    } else {
        btnSend.classList.remove('active');
        btnSend.style.background = 'var(--text-light)';
    }

    // 获取去除了两端空白（包含隐藏换行符、零宽字符）后的文本
    const cleanText = text.replace(/[\s\n\r\u200b\uFEFF]+/g, '');

    // 兼容中文输入法的顿号 "、" 也能唤出
    if (cleanText.endsWith('/') || cleanText.endsWith('、')) {
        skillMenu.style.display = 'block';
    } else {
        skillMenu.style.display = 'none';
    }

    // Reset placeholder if empty
    if (text.length === 0 && !mainInput.querySelector('.skill-pill')) {
        mainInput.setAttribute('data-placeholder', defaultPlaceholder);
    }
});

// Hide skill menu if clicked outside
document.addEventListener('click', (e) => {
    if (!mainInput.contains(e.target) && !skillMenu.contains(e.target)) {
        skillMenu.style.display = 'none';
    }
});

// Helper: 递归地从末尾开始寻找并移除文本节点中最后一个 `/` 或 `、`
function removeTrailingSlash(parent) {
    let nodes = Array.from(parent.childNodes);
    for (let i = nodes.length - 1; i >= 0; i--) {
        let node = nodes[i];
        if (node.nodeType === Node.TEXT_NODE) {
            let text = node.textContent;
            if (/[\/、]\s*$/.test(text)) {
                node.textContent = text.replace(/[\/、]\s*$/, '');
                return true; // 成功移除
            } else if (text.trim().replace(/[\u200b\uFEFF]/g, '') !== '') {
                return true; // 遇到了不以斜号或顿号结尾的有效文字，中断继续向前的查找
            }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.nodeName === 'BR') continue;
            // 深入子节点递归查找
            if (removeTrailingSlash(node)) return true;
        }
    }
    return false;
}

// Handle skill selection
skillItems.forEach(item => {
    item.addEventListener('click', () => {
        const skillName = item.getAttribute('data-skill');
        const skillPlaceholder = item.getAttribute('data-placeholder');

        // 1. 查找并移除旧的 Skill 胶囊（确保全局唯一）
        const oldPill = mainInput.querySelector('.skill-pill');
        if (oldPill) {
            oldPill.remove();
        }
        const oldGuide = mainInput.querySelector('.skill-guide');
        if (oldGuide) {
            oldGuide.remove();
        }

        // 2. 移除尾部的 / 或者 、
        // 因为 contenteditable 会产生嵌套的 <div><p> 等元素，此处必须递归处理，不能光遍历子级
        removeTrailingSlash(mainInput);

        // 3. 收拾可能残留的开头的空白符
        if (mainInput.firstChild && mainInput.firstChild.nodeType === Node.TEXT_NODE) {
            mainInput.firstChild.textContent = mainInput.firstChild.textContent.replace(/^\u00A0/, '');
        }

        // 4. 根据不同的 Skill 映射到不同的马卡龙配色样式
        const skillMeta = skillMetaMap[skillName] || {
            className: 'pill-copy',
            guideText: '描述你的目标与约束，我会为你规划下一步执行方案。'
        };

        // 5. 在输入框的最头部插入新的唯一胶囊 + 引导文案
        const pillHtml = `<span contenteditable="false" class="skill-pill ${skillMeta.className}">/${skillName}</span><span contenteditable="false" class="skill-guide">${skillMeta.guideText}</span>&nbsp;`;
        mainInput.insertAdjacentHTML('afterbegin', pillHtml);
        
        // Update placeholder
        mainInput.setAttribute('data-placeholder', skillPlaceholder);
        
        // Hide menu
        skillMenu.style.display = 'none';

        // Trigger input event to update btn Send
        mainInput.dispatchEvent(new Event('input'));
        
        // Automatically focus back at the end of the input
        setCursorToEnd(mainInput);
    });
});

// Handle send action
function handleSend() {
    const text = (mainInput.textContent || '').trim();
    if (!text && !mainInput.querySelector('.skill-pill')) return;

    // 获取当前模拟角色 (仅作 demo 随机反馈用)
    const currentRole = roleSelect.value;
    
    // Extract pill name if exists
    const pillElement = mainInput.querySelector('.skill-pill');
    const skillPrefix = pillElement ? pillElement.innerText + ' ' : '';
    const isStrategySkill = pillElement && pillElement.innerText === '/营销策略';
    const isCopySkill = pillElement && pillElement.innerText === '/广告文案';
    const isABSkill = pillElement && pillElement.innerText === '/AB实验';
    
    // 从 DOM 提取纯文本正文内容（去除 pill 与引导文案）
    const inputClone = mainInput.cloneNode(true);
    inputClone.querySelectorAll('.skill-pill, .skill-guide').forEach((el) => el.remove());
    let bodyText = (inputClone.textContent || '').replace(/\u00A0/g, ' ').trim();
    
    if (isStrategySkill && !bodyText) {
        bodyText = strategyDemoUserMessage;
    } else if (isCopySkill && !bodyText) {
        bodyText = "为方块消消乐 创作广告文案";
    }
    
    // 如果是首轮触发广告文案（多交互模式）
    if (isCopySkill && (bodyText.includes('文案') || bodyText.includes('方块消消乐'))) {
        enterChatMode();
        const userMessageHtml = `
            <div class="message user">
                <div class="msg-avatar"><i class="ri-user-line"></i></div>
                <div class="msg-bubble">${escapeHtml(skillPrefix + bodyText).replace(/\n/g, '<br>')}</div>
            </div>
        `;
        contentStage.insertAdjacentHTML('beforeend', userMessageHtml);
        contentStage.scrollTop = contentStage.scrollHeight;
        resetComposerState();

        const loadingId = `loadingMsg-${loadingCounter += 1}`;
        const loadingMessageHtml = `
            <div class="message ai" id="${loadingId}">
                <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
                <div class="msg-bubble">
                    <span style="color:var(--text-muted);"><i class="ri-loader-4-line" style="display:inline-block; animation: spin 1s linear infinite;"></i> 正在解析实体意图...</span>
                </div>
            </div>
        `;
        contentStage.insertAdjacentHTML('beforeend', loadingMessageHtml);
        contentStage.scrollTop = contentStage.scrollHeight;
        
        if (responseTimer) clearTimeout(responseTimer);
        responseTimer = setTimeout(() => {
            const loadingMsg = document.getElementById(loadingId);
            if (!loadingMsg) return;
            
            const interactiveHTML = `
                <div class="msg-bubble">
                    <h3>🎯 准备生成《方块消消乐》广告文案</h3>
                    <p style="margin-bottom: 8px;">为了给您进行最合适的约束校验和创意切入，请选择以下核心营销目标：</p>
                    <div class="options-form">
                        <div class="option-group">
                            <label>营销平台：</label>
                            <select id="selPlatform" class="option-select">
                                <option value="Google Ads (RSA)">Google Ads (RSA)</option>
                                <option value="Meta 动态文案组合">Meta 动态文案组合</option>
                                <option value="TikTok 信息流图文">TikTok 信息流图文</option>
                            </select>
                        </div>
                        <div class="option-group">
                            <label>营销目的：</label>
                            <select id="selObjective" class="option-select">
                                <option value="解压痛点拉新">解压痛点拉新</option>
                                <option value="核心玩法展示">核心玩法展示</option>
                                <option value="沉睡用户召回">沉睡用户召回</option>
                            </select>
                        </div>
                        <div class="option-group">
                            <label>营销人群：</label>
                            <select id="selAudience" class="option-select">
                                <option value="25-35岁 通用打工人">25-35岁 通用打工人</option>
                                <option value="泛娱乐休闲游戏用户">泛娱乐休闲游戏用户</option>
                                <option value="年轻大学生群体">年轻大学生群体</option>
                            </select>
                        </div>
                        <button class="options-submit" onclick="submitCopyOptions(this)">✅ 确认开启工作流</button>
                    </div>
                </div>
            `;
            loadingMsg.innerHTML = `
                <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
                ${interactiveHTML}
            `;
            contentStage.scrollTop = contentStage.scrollHeight;
        }, 800);
        return;
    }
    
    // 如果是首轮触发AB实验（多交互模式）
    const isABTextTrigger = text.toLowerCase().includes('ab实验') || text.toLowerCase().includes('ab测试') || text.includes('设计实验');
    if ((isABSkill || isABTextTrigger) && !text.includes('1、营销计划的转化率')) {
        if (!bodyText) {
            bodyText = "帮我设计实验";
        }
        enterChatMode();
        const userMessageHtml = `
            <div class="message user">
                <div class="msg-avatar"><i class="ri-user-line"></i></div>
                <div class="msg-bubble">${escapeHtml(skillPrefix + bodyText).replace(/\n/g, '<br>')}</div>
            </div>
        `;
        contentStage.insertAdjacentHTML('beforeend', userMessageHtml);
        contentStage.scrollTop = contentStage.scrollHeight;
        resetComposerState();

        const loadingId = `loadingMsg-${loadingCounter += 1}`;
        const loadingMessageHtml = `
            <div class="message ai" id="${loadingId}">
                <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
                <div class="msg-bubble">
                    <span style="color:var(--text-muted);"><i class="ri-loader-4-line" style="display:inline-block; animation: spin 1s linear infinite;"></i> The "ab-test-setup" skill is loading</span>
                </div>
            </div>
        `;
        contentStage.insertAdjacentHTML('beforeend', loadingMessageHtml);
        contentStage.scrollTop = contentStage.scrollHeight;
        
        if (responseTimer) clearTimeout(responseTimer);
        responseTimer = setTimeout(() => {
            const loadingMsg = document.getElementById(loadingId);
            if (!loadingMsg) return;
            
            const interactiveHTML = `
                <div class="msg-bubble markdown">
                    <p>⏺ 好的，让我帮你设计 A/B 测试实验。在开始之前，我需要了解一些基本信息：</p>
                    <p>请告诉我：</p>
                    <ol>
                        <li><strong>测试目标</strong> - 你想要改进什么？比如某个页面的转化率、按钮点击率、注册率等？</li>
                        <li><strong>当前状态</strong> - 你目前页面的基准转化率是多少？每天大概有多少访问量？</li>
                        <li><strong>你考虑做什么改变？</strong> 比如修改标题、按钮颜色、文案、页面布局等？</li>
                        <li><strong>最小可检测效果</strong> - 你希望能够检测到多大的提升？（例如 5%、10%、20%）</li>
                        <li><strong>你有什么工具可用？</strong> 比如 PostHog、Optimizely、VWO 或者自己开发？</li>
                        <li><strong>测试时间范围</strong> - 你希望测试跑多久？</li>
                        <li><strong>之前有做过相关测试吗？</strong></li>
                    </ol>
                    <p>请提供这些信息，我来帮你设计一个严谨的 A/B 测试方案。</p>
                </div>
            `;
            loadingMsg.innerHTML = `
                <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
                ${interactiveHTML}
            `;
            contentStage.scrollTop = contentStage.scrollHeight;

            // 自动填充用户的下一次输入，专门针对演讲答辩时的“免拼写”需求
            mainInput.innerText = "1、营销计划的转化率\n2、3%的转化率 每天10000uv\n3、改变营销人群标签\n4、20%\n5、火山引擎的实验工具\n6、7天\n7、没有";
            mainInput.style.height = 'auto';
            mainInput.style.height = (mainInput.scrollHeight) + 'px';
            mainInput.focus();
        }, 1200);
        return;
    }

    // 拦截用户的第二轮文本输入（回答7个问题），演讲者只需此时直接敲击回车！
    if (text.includes('1、营销计划的转化率') || text.includes('3%的转化率')) {
        enterChatMode();
        const userMessageHtml = `
            <div class="message user">
                <div class="msg-avatar"><i class="ri-user-line"></i></div>
                <div class="msg-bubble">${escapeHtml(text).replace(/\n/g, '<br>')}</div>
            </div>
        `;
        contentStage.insertAdjacentHTML('beforeend', userMessageHtml);
        contentStage.scrollTop = contentStage.scrollHeight;
        resetComposerState();

        const aiMessageId = `ai-thinking-ab-${Date.now()}`;
        const aiMessageHtml = `
            <div class="message ai" id="${aiMessageId}">
                <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
                <div class="msg-bubble" style="width:100%;">
                    <div class="thinking-box" id="thinkBox-${aiMessageId}">
                        <div class="thinking-step" id="step1-${aiMessageId}"><i class="ri-loader-4-line"></i> 正在处理输入参数并设计 A/B 实验...</div>
                    </div>
                    <div class="markdown" id="result-${aiMessageId}" style="display:none; margin-top:20px;"></div>
                </div>
            </div>
        `;
        contentStage.insertAdjacentHTML('beforeend', aiMessageHtml);
        contentStage.scrollTop = contentStage.scrollHeight;

        setTimeout(() => {
            document.getElementById(`step1-${aiMessageId}`).innerHTML = '<i class="ri-check-line"></i> 样本量与统计功效校验完成。';
            const s2 = document.createElement('div');
            s2.className = 'thinking-step';
            s2.id = `step2-${aiMessageId}`;
            s2.innerHTML = `<i class="ri-loader-4-line"></i> 正在生成火山引擎配置清单与风险提示...`;
            document.getElementById(`thinkBox-${aiMessageId}`).appendChild(s2);
            contentStage.scrollTop = contentStage.scrollHeight;
        }, 1000);

        setTimeout(() => {
            document.getElementById(`step2-${aiMessageId}`).innerHTML = '<i class="ri-check-line"></i> 实验方案生成完毕。';
            document.getElementById(`thinkBox-${aiMessageId}`).style.borderLeftColor = '#10b981';
            
            const markdownStr = `⏺ 好的，根据你提供的信息，我来帮你设计这个 A/B 测试实验：

---
### 实验设计

#### 1. 假设 (Hypothesis)

**Control (A组)**: 原有营销人群标签  
**Treatment (B组)**: 新营销人群标签

**假设陈述**：  
因为  
*[待补充：为什么你认为新人群标签会更好？比如数据洞察、竞品分析、用户反馈等]*  
我们相信将营销人群标签从 [原标签] 调整为 [新标签]  
将使营销计划转化率从 3% 提升至 3.6% 以上（20% 提升）  
我们通过对比 A/B 两组的转化率来验证

---
#### 2. 样本量计算

| 参数 | 值 |
|---|---|
| 基准转化率 | 3% |
| 目标提升 | 20% |
| 目标转化率 | 3.6% |
| 统计显著性 | 95% |
| 统计功效 | 80% |
| 所需样本量 | 约 29,000 人/组 |
| 总样本量 | 约 58,000 人 |

**预计实验周期**：
- 每天 10,000 UV × 7天 = 70,000 总 UV
- 满足实验所需样本量 ✅

---
#### 3. 指标设计

| 类型 | 指标 | 定义 |
|---|---|---|
| 主指标 | 转化率 | 完成目标行为的用户数 / 触达用户数 |
| 次要指标 | 点击率 (CTR) | 点击用户数 / 触达用户数 |
| 次要指标 | 落地页跳出率 | 跳出用户数 / 落地页访问数 |
| 护栏指标 | 成本 per 转化 | 花费 / 转化人数（不显著上升） |
| 护栏指标 | 负面反馈率 | 投诉/举报用户数 / 触达用户数 |

---
#### 4. 流量分配

| 方案 | 分配 | 说明 |
|---|---|---|
| 推荐 | 50% / 50% | 标准分配，最大统计效力 |

- 用户进入实验后全程看到同一版本（一致性）
- 确保人群标签差异是唯一变量

---
#### 5. 实验分组逻辑

**用户ID Hash → 分配到 A 或 B 组**
- A 组：继续使用原有营销人群标签
- B 组：使用新营销人群标签

---
#### 6. 实施检查清单

- 确认 A/B 组人群标签已正确配置
- 确认追踪事件已埋点（转化事件、点击事件）
- 确认 UA 标识一致性（同用户看到同一版本）
- QA 验证两个版本展示正常
- 确认火山引擎实验工具流量分配正常

---
#### 7. 实验期间注意事项

**DO ✅**
- 记录每日外部因素（节假日、竞品动态等）
- 监控护栏指标是否异常

**DON'T ❌**
- 提前查看结果并停止实验
- 实验中途修改人群标签
- 引入新的流量来源

---
#### 8. 火山引擎配置要点

| 配置项 | 建议 |
|---|---|
| 实验类型 | A/B 测试 |
| 流量分配 | 50% / 50% |
| 分组方式 | 用户 ID 哈希 |
| 评估指标 | 转化率（主）、CTR（次） |
| 实验周期 | 7 天（建议延长至 10-14 天更稳妥） |

---
### ⚠️ 风险提示

**7 天可能不够**：
- 按当前流量，7 天约 70,000 UV，勉强满足 58,000 样本
- 如果实验前几日数据波动较大，可能需要延长
- **建议**： 预算允许的情况下，延长至 10-14 天

---
### 下一步

1. **请补充假设陈述**：为什么你认为新人群标签会更好？（数据依据？）
2. 确认 **追踪事件** 是否已埋点？
3. 确定 **新人群标签** 的具体定义

你可以告诉我这些信息，我可以帮你完善假设或进一步细化方案。`;
            
            const resBox = document.getElementById(`result-${aiMessageId}`);
            resBox.style.display = 'block';
            // 使用新引入的 marked 库处理带表格的复杂 Markdown，如果失败则优雅降级
            resBox.innerHTML = window.marked ? window.marked.parse(markdownStr) : renderMarkdown(markdownStr);
            contentStage.scrollTop = contentStage.scrollHeight;
        }, 3000);
        return;
    }
    
    // Fallback for non script paths (e.g. strategy)
    
    let loadingText = 'AdAgent 正在调用 Skill 处理工作流...';
    if (isStrategySkill) {
        loadingText = 'AdAgent 正在运行 营销策略 Skill，生成平台适配计划...';
    } else if (isCopySkill) {
        loadingText = 'AdAgent 正在运行 广告文案 Skill，查阅规则并生成生成文案变体...';
    }
    
    enterChatMode();
    const loadingId = `loadingMsg-${loadingCounter += 1}`;
    const userMessageHtml = `
        <div class="message user">
            <div class="msg-avatar"><i class="ri-user-line"></i></div>
            <div class="msg-bubble">${escapeHtml(userMessage).replace(/\n/g, '<br>')}</div>
        </div>
    `;
    const loadingMessageHtml = `
        <div class="message ai" id="${loadingId}">
            <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
            <div class="msg-bubble">
                <span style="color:var(--text-muted);"><i class="ri-loader-4-line" style="display:inline-block; animation: spin 1s linear infinite;"></i> ${loadingText}</span>
            </div>
        </div>
    `;

    // Append chat history
    contentStage.insertAdjacentHTML('beforeend', `${userMessageHtml}${loadingMessageHtml}`);
    contentStage.scrollTop = contentStage.scrollHeight;
    resetComposerState();

    // Simulate AI response
    if (responseTimer) {
        clearTimeout(responseTimer);
    }

    responseTimer = setTimeout(() => {
        const loadingMsg = document.getElementById(loadingId);
        if (!loadingMsg) {
            responseTimer = null;
            return;
        }

        let responseHTML = '';

        if (isStrategySkill) {
            responseHTML = `
                <div class="msg-bubble markdown">
                    ${renderMarkdown(strategyDemoReplyMarkdown)}
                </div>
            `;
        } else if (pillElement && pillElement.innerText === '/素材裂变') {
            responseHTML = `
                <div class="msg-bubble">
                    <h3>🎨 好的，为您启动图片素材裂变流程</h3>
                    <p>已调用 creative-resize() 函数，匹配渠道尺寸规范：</p>
                    <div class="canvas-grid">
                        <div>
                            <div class="img-placeholder"><i class="ri-image-line" style="font-size:32px;"></i></div>
                            <p style="font-size:12px; margin-top:8px; color:var(--text-muted);">1080x1920 竖版</p>
                        </div>
                        <div>
                            <div class="img-placeholder"><i class="ri-image-line" style="font-size:32px;"></i></div>
                            <p style="font-size:12px; margin-top:8px; color:var(--text-muted);">1080x1080 正方形</p>
                        </div>
                        <div>
                            <div class="img-placeholder"><i class="ri-image-line" style="font-size:32px;"></i></div>
                            <p style="font-size:12px; margin-top:8px; color:var(--text-muted);">1280x720 横版</p>
                        </div>
                    </div>
                </div>
            `;
        } else if (pillElement && pillElement.innerText === '/数据归因') {
            responseHTML = `
                <div class="msg-bubble">
                    <h3>📊 已完成数据洞察报表检索</h3>
                    <p>已通过 BI 数仓调取了最新大盘数据。摘要如下：</p>
                    <div class="mock-card" style="display: flex; gap: 24px;">
                        <div>
                            <div style="font-size:12px; color:var(--text-muted)">全局 ROI (首日)</div>
                            <div style="font-size:24px; font-weight:600;">14.2% <i class="ri-arrow-up-line" style="color:#10b981; font-size:16px;"></i></div>
                        </div>
                        <div>
                            <div style="font-size:12px; color:var(--text-muted)">转化成本</div>
                            <div style="font-size:24px; font-weight:600;">￥86.5 <i class="ri-arrow-down-line" style="color:#10b981; font-size:16px;"></i></div>
                        </div>
                    </div>
                    <p style="margin-top:16px;">消耗主力在头条渠道，且长尾流量的稳定性提升。</p>
                </div>
            `;
        } else {
             responseHTML = `
                <div class="msg-bubble">
                    <h3>✅ 接收完毕</h3>
                    <p>已使用您选择的技能或自动路由策略。基于当前文档：</p>
                    <div class="mock-card">
                        <p><strong>理解意图：</strong> 您的任务已录入处理队列。</p>
                        <p><strong>动作响应：</strong> 将调用对应 MCP 获取后续所需数据。</p>
                    </div>
                    <p style="margin-top:16px;">您可以继续输入，或返回首页新建其他任务。</p>
                </div>
            `;
        }

        loadingMsg.innerHTML = `
            <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
            ${responseHTML}
        `;
        contentStage.scrollTop = contentStage.scrollHeight;
        responseTimer = null;
    }, 1500);
}

// 动态导出方法（挂载到 window）
window.submitCopyOptions = function(btnElem) {
    btnElem.disabled = true;
    btnElem.innerText = "智能体执行中...";
    
    const platform = document.getElementById('selPlatform').value;
    const objective = document.getElementById('selObjective').value;
    const audience = document.getElementById('selAudience').value;

    const userMessageHtml = `
        <div class="message user">
            <div class="msg-avatar"><i class="ri-user-line"></i></div>
            <div class="msg-bubble markdown" style="background:var(--bg-sidebar); color:var(--text-main); border:1px solid var(--border-color);">
                <strong>已选择参数并开始调度：</strong><br>
                • 平台：${platform}<br>
                • 目的：${objective}<br>
                • 人群：${audience}
            </div>
        </div>
    `;

    const aiMessageId = `ai-thinking-${Date.now()}`;
    const aiMessageHtml = `
        <div class="message ai" id="${aiMessageId}">
            <div class="msg-avatar"><i class="ri-robot-2-line"></i></div>
            <div class="msg-bubble" style="width:100%;">
                <div class="thinking-box" id="thinkBox-${aiMessageId}">
                    <div class="thinking-step" id="step1-${aiMessageId}"><i class="ri-loader-4-line"></i> 正在拉取《方块消消乐》产品库与历史表现大盘...</div>
                </div>
                <div class="markdown" id="result-${aiMessageId}" style="display:none; margin-top:20px;"></div>
            </div>
        </div>
    `;
    
    contentStage.insertAdjacentHTML('beforeend', userMessageHtml + aiMessageHtml);
    contentStage.scrollTop = contentStage.scrollHeight;

    // 模拟大模型链式思考过程 (3步)
    setTimeout(() => {
        document.getElementById(`step1-${aiMessageId}`).innerHTML = '<i class="ri-check-line"></i> 知识库检索完毕，已关联《方块消消乐》产品特性。';
        const s2 = document.createElement('div');
        s2.className = 'thinking-step';
        s2.id = `step2-${aiMessageId}`;
        s2.innerHTML = `<i class="ri-loader-4-line"></i> 正在解析 ${platform} 官方文档边界约束规则...`;
        document.getElementById(`thinkBox-${aiMessageId}`).appendChild(s2);
        contentStage.scrollTop = contentStage.scrollHeight;
    }, 1200);

    setTimeout(() => {
        document.getElementById(`step2-${aiMessageId}`).innerHTML = '<i class="ri-check-line"></i> 已适配约束并挂载违禁词黑名单（拒绝使用极端夸大词）。';
        const s3 = document.createElement('div');
        s3.className = 'thinking-step';
        s3.id = `step3-${aiMessageId}`;
        s3.innerHTML = `<i class="ri-loader-4-line"></i> 基于 [${objective}] 强化学习模型，并发生成多套创意变体...`;
        document.getElementById(`thinkBox-${aiMessageId}`).appendChild(s3);
        contentStage.scrollTop = contentStage.scrollHeight;
    }, 2800);

    setTimeout(() => {
        document.getElementById(`step3-${aiMessageId}`).innerHTML = '<i class="ri-check-line"></i> 变体生成完毕，质量过滤及字符检查均 Pass。';
        document.getElementById(`thinkBox-${aiMessageId}`).style.borderLeftColor = '#94a3b8'; // gray out finished box
        
        // 最后呈现富文本与下载卡片
        const resBox = document.getElementById(`result-${aiMessageId}`);
        resBox.style.display = 'block';
        resBox.innerHTML = `
            <h2>✨ 广告文案 Skill 终态报告</h2>
            <p>已满足所有约束！针对 <strong>${audience}</strong>，我生成了如下几个切入点的强情感沟通文案，并为您完成了打包：</p>
            <hr>
            <h3>1. ${objective.includes("解压") ? "痛点场景共鸣" : "游戏爽感突出"}</h3>
            <ul>
            <li><strong>Headline 1</strong> (13/30): 压力大？点点消消 ✅ Pass</li>
            <li><strong>Headline 2</strong> (14/30): 沉浸式消除真解压 ✅ Pass</li>
            <li><strong>Description 1</strong> (33/90): 划动指尖，连环爆破！上班摸鱼、通勤路上的解压神器。 ✅ Pass</li>
            </ul>

            <h3>2. 无网离线零碎体验</h3>
            <ul>
            <li><strong>Headline 1</strong> (12/30): 没网也能畅快玩 ✅ Pass</li>
            <li><strong>Headline 2</strong> (15/30): 随时随地下两局 ✅ Pass</li>
            <li><strong>Description 1</strong> (45/90): 彻底告别流量焦虑！没WiFi也能体验上千个精心设计的消除关卡，立刻下载试玩！ ✅ Pass</li>
            </ul>
            
            <div class="download-card">
                <div class="download-card-info">
                    <i class="ri-file-excel-2-line"></i>
                    <div class="download-card-text">
                        <strong>AdCopy_${platform.replace(/\s|[()]/g,"")}_方块消消乐.csv</strong>
                        <span>共计 15 条标题、4 条描述 · CSV 格式</span>
                    </div>
                </div>
                <!-- 真实模拟下载的触点 -->
                <button class="btn-download" onclick="triggerMockDownload()">
                    <i class="ri-download-cloud-2-line"></i> 下载 CSV 到本地
                </button>
            </div>
        `;
        contentStage.scrollTop = contentStage.scrollHeight;
    }, 4500);
}

window.triggerMockDownload = function() {
    const csvContent = "Campaign,Ad Group,Headline 1,Headline 2,Description 1,Character Check\\n方块消消乐_大盘拉新,通用职场组,压力大？点点消消,沉浸式消除真解压,划动指尖连环爆破！上班摸鱼、通勤路上的解压神器。,PASS";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "AdCopy_GoogleAdsRSA_方块消消乐.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 删除废弃的 submitAbOptions 函数

btnSend.addEventListener('click', handleSend);
mainInput.addEventListener('keydown', (e) => {
    // 遇到特定按键迅速弹窗（支持英文 `/` 或 中文 `、`）
    if (e.key === '/' || e.key === '、') {
        setTimeout(() => skillMenu.style.display = 'block', 50);
    }
    
    // Send on enter
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
});

// nav styling mock
const navItems = document.querySelectorAll('.nav-item');
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        
        // Reset view just for demo
        resetComposerState();
        exitChatMode();
        if (responseTimer) {
            clearTimeout(responseTimer);
            responseTimer = null;
        }
    });
});
