<template>
  <div class="canteen-container">
    <transition name="slide-down">
      <div v-if="notification.show" :class="['notification', notification.type]">
        {{ notification.msg }}
      </div>
    </transition>

    <header class="page-header">
      <h1>智慧食堂 AI 菜品管理</h1>
      <p>基础信息维护 & AI 视觉场景重构</p>
    </header>

    <div class="main-layout">
      <aside class="form-card">
        <div class="section-title">
          <span class="step-num">1</span>
          <h3>基础信息 & 素材</h3>
        </div>
        
        <div class="form-body">
          <div class="input-item">
            <label :class="{ 'label-error': vTouch && !dish.name }">
              菜品名称 <span v-if="vTouch && !dish.name">* 必填</span>
            </label>
            <input 
              v-model="dish.name" 
              type="text" 
              placeholder="请输入菜品名称" 
              :class="{ 'input-error': vTouch && !dish.name }"
              @input="vTouch = false"
            />
          </div>
          
          <div class="input-item">
            <label>实拍原图 (可选)</label>
            <div class="upload-wrapper" @click="triggerFileInput">
              <input type="file" ref="fileInput" @change="onFileChange" accept="image/*" style="display: none" />
              <div v-if="!rawImage" class="upload-placeholder">
                <span class="upload-icon">📸</span>
                <p>点击上传实拍图</p>
              </div>
              <div v-else class="image-preview">
                <img :src="rawImage" />
                <div class="upload-mask">更换图片</div>
              </div>
            </div>
          </div>

          <div class="input-item">
            <label>售价 (元)</label>
            <input v-model.number="dish.price" type="number" />
          </div>

          <div class="input-item">
            <label>个性化备注</label>
            <textarea v-model="customPrompt" placeholder="描述你想要的画面效果..."></textarea>
          </div>
        </div>
      </aside>

      <main class="ai-card">
        <div class="section-title">
          <span class="step-num">2</span>
          <h3>AI 视觉实验室</h3>
        </div>

        <div class="style-selector">
          <p class="sub-label">增强策略：</p>
          <div class="tag-group">
            <span 
              v-for="tag in presetTags" :key="tag" 
              :class="['tag', { active: selectedTags.includes(tag) }]"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <div class="preview-window">
          <div v-if="loading" class="loader-overlay">
            <div class="scanner"></div>
            <div class="loader-text">AI 正在精准提取菜品并重构场景...</div>
          </div>

          <div v-if="aiResult && !loading" class="comparison-view fade-in">
            <img :src="aiResult" class="main-img" />
            <div class="ai-badge">AI 增强效果</div>
            <div v-if="rawImage" class="raw-thumbnail">
              <img :src="rawImage" />
              <span>原图对照</span>
            </div>
          </div>

          <div v-if="!aiResult && !loading" class="empty-placeholder">
            <div class="magic-icon">🎨</div>
            <p>请配置左侧信息后点击下方按钮</p>
          </div>
        </div>

        <button 
          class="generate-btn" 
          :class="{ 'btn-loading': loading }"
          @click="handleGenerate"
        >
          {{ loading ? '处理中...' : '开始 AI 视觉生成' }}
        </button>

        <div v-if="aiResult && !loading" class="action-bar fade-in">
          <button class="btn-cancel" @click="reset">重置</button>
          <button class="btn-confirm">确认使用</button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';

// 数据模型
const dish = reactive({ name: '', price: 0 });
const vTouch = ref(false); // 是否尝试过点击生成（用于表单校验显隐）
const rawImage = ref(null);
const fileInput = ref(null);
const customPrompt = ref('');
const loading = ref(false);
const aiResult = ref(null);

const notification = reactive({ show: false, msg: '', type: 'warn' });

const presetTags = ['保留原物', '去除杂物', '光影提亮', '增加热气', '景深虚化'];
const selectedTags = ref(['保留原物', '光影提亮']);

// 逻辑方法
const showMsg = (msg, type = 'warn') => {
  notification.msg = msg;
  notification.type = type;
  notification.show = true;
  setTimeout(() => notification.show = false, 3000);
};

const toggleTag = (tag) => {
  const idx = selectedTags.value.indexOf(tag);
  idx > -1 ? selectedTags.value.splice(idx, 1) : selectedTags.value.push(tag);
};

const triggerFileInput = () => fileInput.value.click();

const onFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (res) => rawImage.value = res.target.result;
    reader.readAsDataURL(file);
  }
};

const handleGenerate = () => {
  // 1. 校验逻辑
  if (!dish.name || dish.name.trim() === '') {
    vTouch.value = true;
    showMsg('请输入菜品名称，以便 AI 识别生成主体');
    return;
  }

  // 2. 模拟生成流程
  loading.value = true;
  aiResult.value = null;
  vTouch.value = false;

  setTimeout(() => {
    loading.value = false;
    // 模拟一张高质量图
    aiResult.value = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop";
    showMsg('AI 场景生成成功！', 'success');
  }, 2500);
};

const reset = () => {
  aiResult.value = null;
  rawImage.value = null;
  dish.name = '';
  vTouch.value = false;
};
</script>

<style scoped>
/* 核心容器 */
.canteen-container { max-width: 1080px; margin: 40px auto; padding: 0 20px; font-family: system-ui, -apple-system, sans-serif; }

/* 侧边通知栏 */
.notification {
  position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
  z-index: 1000; padding: 12px 24px; border-radius: 8px; color: #fff;
  font-weight: 500; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}
.notification.warn { background: #e6a23c; }
.notification.success { background: #67c23a; }

/* 页面结构 */
.page-header { text-align: center; margin-bottom: 40px; }
.main-layout { display: grid; grid-template-columns: 340px 1fr; gap: 30px; }

/* 卡片样式 */
.form-card, .ai-card { background: #fff; padding: 24px; border-radius: 16px; border: 1px solid #f0f0f0; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }

/* 校验反馈样式 */
.input-error { border-color: #f56c6c !important; background: #fffbfa !important; animation: shake 0.4s; }
.label-error { color: #f56c6c !important; font-weight: bold; }

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

/* 上传控件 */
.upload-wrapper {
  width: 100%; height: 160px; background: #fafafa; border: 2px dashed #e5e7eb;
  border-radius: 12px; display: flex; align-items: center; justify-content: center;
  cursor: pointer; overflow: hidden; position: relative;
}
.image-preview img { width: 100%; height: 160px; object-fit: cover; }
.upload-mask { position: absolute; bottom: 0; width: 100%; background: rgba(0,0,0,0.5); color: #fff; font-size: 11px; text-align: center; padding: 4px 0; }

/* 预览与扫描 */
.preview-window {
  margin-top: 20px; height: 420px; background: #fcfcfc; border-radius: 12px;
  border: 1px solid #f0f0f0; position: relative; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
}
.scanner {
  position: absolute; top: 0; width: 100%; height: 2px;
  background: linear-gradient(90deg, transparent, #4a90e2, transparent);
  animation: scan 2.5s infinite linear;
}
@keyframes scan { from { top: 0%; } to { top: 100%; } }

/* 对比组件 */
.comparison-view { position: relative; width: 100%; height: 100%; }
.main-img { width: 100%; height: 100%; object-fit: cover; }
.raw-thumbnail {
  position: absolute; bottom: 15px; left: 15px; width: 100px;
  border: 2px solid #fff; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.2);
}
.raw-thumbnail img { width: 100%; display: block; }
.raw-thumbnail span { display: block; font-size: 10px; background: #fff; text-align: center; padding: 2px; }

/* 按钮组 */
.generate-btn {
  width: 100%; margin-top: 25px; padding: 16px; border-radius: 10px;
  background: #1f2937; color: #fff; font-weight: 600; cursor: pointer; border: none;
}
.generate-btn:hover { background: #374151; }
.generate-btn:disabled { background: #9ca3af; cursor: not-allowed; }

.action-bar { display: flex; gap: 12px; margin-top: 20px; }
.btn-confirm { flex: 2; padding: 12px; background: #4a90e2; color: #fff; border-radius: 8px; border: none; cursor: pointer; }
.btn-cancel { flex: 1; padding: 12px; background: #fff; border: 1px solid #d1d5db; border-radius: 8px; cursor: pointer; }

/* 动画 */
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.3s ease; }
.slide-down-enter-from { transform: translate(-50%, -100%); opacity: 0; }
.fade-in { animation: fadeIn 0.6s ease; }
@keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }

/* 通用间距 */
.section-title { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; }
.step-num { background: #4a90e2; color: #fff; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; }
.input-item { margin-bottom: 18px; }
.input-item label { display: block; font-size: 14px; margin-bottom: 6px; color: #4b5563; }
input, select, textarea { width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; box-sizing: border-box; }
.tag-group { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.tag { padding: 5px 14px; background: #f3f4f6; border-radius: 20px; font-size: 12px; cursor: pointer; border: 1px solid transparent; }
.tag.active { background: #ebf5ff; color: #1d4ed8; border-color: #bfdbfe; }
.empty-placeholder { text-align: center; color: #9ca3af; }
.magic-icon { font-size: 40px; margin-bottom: 10px; }
</style>