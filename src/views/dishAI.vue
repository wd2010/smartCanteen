<template>
  <div class="canteen-container">
    <header class="page-header">
      <h1>智慧食堂 AI 菜品管理</h1>
      <p>上传实拍原图，由 AI 自动完成抠图、美化与场景重构</p>
    </header>

    <div class="main-layout">
      <aside class="form-card">
        <div class="section-title">
          <span class="step-num">1</span>
          <h3>基础信息 & 素材</h3>
        </div>
        
        <div class="form-body">
          <div class="input-item">
            <label>菜品名称</label>
            <input v-model="dish.name" type="text" placeholder="请输入菜品名称" />
          </div>
          
          <div class="input-item">
            <label>实拍原图 (可选)</label>
            <div class="upload-wrapper" @click="triggerFileInput">
              <input 
                type="file" 
                ref="fileInput" 
                @change="onFileChange" 
                accept="image/*" 
                style="display: none" 
              />
              <div v-if="!rawImage" class="upload-placeholder">
                <span class="upload-icon">📸</span>
                <p>点击上传菜品实拍</p>
                <small>AI 将基于此图进行增强</small>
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
            <label>个性化需求</label>
            <textarea v-model="customPrompt" placeholder="例如：保留原图菜品，背景换成木纹台面..."></textarea>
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
              v-for="tag in presetTags" 
              :key="tag" 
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
            <div class="result-main">
              <img :src="aiResult" alt="AI Generated" class="main-img" />
              <div class="ai-badge">AI 增强效果</div>
            </div>
            <div v-if="rawImage" class="raw-thumbnail">
              <img :src="rawImage" />
              <span>原图对比</span>
            </div>
          </div>

          <div v-if="!aiResult && !loading" class="empty-placeholder">
            <div class="magic-icon">🎨</div>
            <p>上传图片或输入名称后开启 AI 增强</p>
          </div>
        </div>

        <button 
          class="generate-btn" 
          :disabled="loading || !dish.name" 
          @click="handleGenerate"
        >
          {{ loading ? '图像处理中...' : (rawImage ? '基于原图智能增强' : '直接生成 AI 示意图') }}
        </button>

        <div v-if="aiResult && !loading" class="action-bar fade-in">
          <button class="btn-cancel" @click="reset">重置</button>
          <button class="btn-confirm">确认使用，同步至终端</button>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';

const dish = reactive({ name: '', price: 0 });
const rawImage = ref(null);
const fileInput = ref(null);
const customPrompt = ref('');
const loading = ref(false);
const aiResult = ref(null);

const presetTags = ['保留原物', '智能抠图', '光影提亮', '去除杂物', '增加热气', '景深虚化'];
const selectedTags = ref(['保留原物', '光影提亮', '景深虚化']);

const toggleTag = (tag) => {
  const idx = selectedTags.value.indexOf(tag);
  idx > -1 ? selectedTags.value.splice(idx, 1) : selectedTags.value.push(tag);
};

const triggerFileInput = () => fileInput.value.click();

const onFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (res) => {
      rawImage.value = res.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const handleGenerate = () => {
  loading.value = true;
  aiResult.value = null;

  // 模拟发送到后端的逻辑
  console.log("正在处理:", {
    originalImage: rawImage.value ? "已上传" : "未上传",
    taskType: rawImage.value ? "Img2Img (图生图)" : "Text2Img (文生图)",
    prompt: dish.name + selectedTags.value.join(',')
  });

  setTimeout(() => {
    loading.value = false;
    // 模拟一张高质量图
    aiResult.value = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop";
  }, 2500);
};

const reset = () => {
  aiResult.value = null;
  rawImage.value = null;
};
</script>

<style scoped>
/* 延续之前的样式并新增/优化以下部分 */
.upload-wrapper {
  width: 100%;
  height: 180px;
  background: #f8fafc;
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.2s;
  position: relative;
}

.upload-wrapper:hover {
  border-color: #4a90e2;
  background: #f0f7ff;
}

.upload-placeholder {
  text-align: center;
  color: #94a3b8;
}

.upload-icon { font-size: 32px; display: block; margin-bottom: 8px; }

.image-preview img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.upload-mask {
  position: absolute;
  bottom: 0; width: 100%;
  background: rgba(0,0,0,0.5);
  color: #fff;
  font-size: 12px;
  padding: 5px 0;
  text-align: center;
}

/* 对比视图 */
.comparison-view {
  width: 100%;
  height: 100%;
  position: relative;
}

.raw-thumbnail {
  position: absolute;
  bottom: 15px;
  left: 15px;
  width: 100px;
  border: 2px solid #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
  overflow: hidden;
  background: #fff;
}

.raw-thumbnail img { width: 100%; display: block; }
.raw-thumbnail span {
  display: block;
  font-size: 10px;
  text-align: center;
  background: #fff;
  padding: 2px 0;
}

/* 之前已定义的样式... */
.canteen-container { max-width: 1100px; margin: 40px auto; padding: 0 20px; font-family: sans-serif; }
.main-layout { display: grid; grid-template-columns: 350px 1fr; gap: 25px; }
.form-card, .ai-card { background: #fff; padding: 24px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
.section-title { display: flex; gap: 10px; align-items: center; margin-bottom: 20px; }
.step-num { background: #4a90e2; color: #fff; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; }
.input-item { margin-bottom: 15px; }
.input-item label { display: block; font-size: 14px; margin-bottom: 5px; color: #666; }
input, select, textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; box-sizing: border-box; }
.tag-group { display: flex; flex-wrap: wrap; gap: 8px; }
.tag { padding: 5px 12px; background: #f0f2f5; border-radius: 15px; font-size: 12px; cursor: pointer; }
.tag.active { background: #4a90e2; color: #fff; }
.preview-window { margin-top: 20px; height: 400px; background: #fdfdfd; border: 1px solid #eee; border-radius: 12px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.main-img { width: 100%; height: 400px; object-fit: cover; }
.ai-badge { position: absolute; top: 15px; right: 15px; background: #52c41a; color: #fff; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
.generate-btn { width: 100%; margin-top: 20px; padding: 15px; background: #1a1a1a; color: #fff; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; }
.action-bar { display: flex; gap: 10px; margin-top: 15px; }
.btn-confirm { flex: 2; padding: 12px; background: #4a90e2; color: #fff; border: none; border-radius: 8px; cursor: pointer; }
.btn-cancel { flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 8px; background: #fff; cursor: pointer; }
.loader-text { margin-top: 10px; color: #4a90e2; font-size: 14px; }
.scanner { position: absolute; top:0; width: 100%; height: 2px; background: #4a90e2; animation: scan 2s infinite linear; }
@keyframes scan { from { top: 0%; } to { top: 100%; } }
.fade-in { animation: fadeIn 0.5s; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
</style>