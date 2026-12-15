import { createRouter, createWebHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import CreatePage from './views/create/CreatePage.vue'
import LibraryPage from './views/library/LibraryPage.vue'
import ProjectsListPage from './views/editor/ProjectsListPage.vue'
import EditorPage from './views/editor/EditorPage.vue'
import ModelsPage from './views/models/ModelsPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // Every page fills the window's width with the same side padding (see App.vue and PAGE_EDGES)
    { path: '/', name: 'home', component: HomeView },
    // One page for the three engines; the engine is chosen on it (and carried in the address).
    { path: '/create', name: 'create', component: CreatePage },
    // Every saved track, whatever made it.
    { path: '/library', name: 'library', component: LibraryPage },
    // The engines' old addresses open Create with that engine.
    { path: '/ace-music', name: 'ace-music', redirect: { name: 'create', query: { engine: 'ace_music' } } },
    { path: '/ace-step', name: 'ace-step', redirect: { name: 'create', query: { engine: 'ace_step' } } },
    // LoRA training is ACE-Step's second mode on Create, so the engine rail stays beside it.
    { path: '/ace-step/lora', name: 'ace-step-lora', redirect: { name: 'create', query: { engine: 'ace_step', ace: 'lora' } } },
    { path: '/yue2', name: 'yue2', redirect: { name: 'create', query: { engine: 'yue2' } } },
    { path: '/stable-audio', name: 'stable-audio', redirect: { name: 'create', query: { engine: 'stable_audio' } } },
    { path: '/editor', name: 'editor-projects', component: ProjectsListPage },
    // Weights and settings of every engine: a settings page, reached from the gear in the header.
    { path: '/models', name: 'models', component: ModelsPage },
    // "From an idea" lives on the home page now; the old address and name lead there.
    { path: '/idea', name: 'idea', redirect: { name: 'home' } },
    // The Sampler was a page of its own; its sounds, notes and drums are lanes of the editor now.
    { path: '/sampler', redirect: { name: 'editor-projects' } },
    // A workspace: full width and one screen high on a desktop, no player (see App.vue).
    { path: '/editor/:id', name: 'editor', component: EditorPage, props: true, meta: { workspace: true } },
  ],
})

export default router
