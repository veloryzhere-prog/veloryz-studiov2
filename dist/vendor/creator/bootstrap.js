const projectBriefFromSession = (() => {
  try { return JSON.parse(sessionStorage.getItem('veloryz.planner.v1') || '{}'); }
  catch { return {}; }
})();
let projectBrief = VeloryzPlanner.normalize(projectBriefFromSession);
const catalogue = window.VELORYZ_CATALOG;
const previews = new Set(catalogue.localPreviews);
window.VeloryzExternalDesignLibrary = {
  entries: () => catalogue.items.filter(item=>item.enabled).map(item=>({
    ...item,
    image:'',
    previewImage:previews.has(item.id) ? '../assets/library/'+item.id+'.webp' : '',
  })),
};
window.addEventListener('DOMContentLoaded',()=>{
  const target = document.querySelector('#creator-mount');
  target.outerHTML = window.VeloryzCreatorV4.renderPage();
});
