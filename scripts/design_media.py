COVERS = {
    'studio': ('os-portfolio-and-agencies-8b-design-studio', '8B Design Studio'),
    'wire': ('os-dashboards-and-saas-tabler', 'Tabler'),
    'cinema': ('os-portfolio-and-agencies-svelte-gsap-site', 'Svelte GSAP site'),
    'glass': ('os-grocery-and-delivery-grilli-restaurant', 'Grilli Restaurant'),
    'type-orbit': ('os-publishing-and-blogs-wren-editorial', 'Wren editorial'),
    'journey': ('os-portfolio-and-agencies-8b-architecture', '8B Architecture'),
    'field': ('os-dashboards-and-saas-refine', 'Refine'),
    'posters': ('os-portfolio-and-agencies-8b-creative-agency', '8B Creative Agency'),
}
HOME_REEL = [
    ('os-portfolio-and-agencies-8b-architecture','8B Architecture','Architecture','Project photography framed by a quiet editorial layout.'),
    ('os-dashboards-and-saas-react-admin','React Admin','Product systems','Navigation and data views for back-office products.'),
    ('os-grocery-and-delivery-grilli-restaurant','Grilli Restaurant','Hospitality','Menu, atmosphere, and reservations in one place.'),
    ('os-portfolio-and-agencies-svelte-gsap-site','Svelte GSAP site','Creative development','Page transitions and scroll-led editorial scenes.'),
    ('os-publishing-and-blogs-wren-editorial','Wren editorial','Publishing','A straightforward reading and browsing experience.'),
    ('os-travel-and-hotel-tournest','Tournest','Travel','A travel site built around destination discovery.'),
]
SERVICE_MEDIA = [
    ('os-portfolio-and-agencies-8b-creative-agency','8B Creative Agency'),
    ('os-dashboards-and-saas-refine','Refine'),
    ('os-portfolio-and-agencies-svelte-gsap-site','Svelte GSAP site'),
    ('os-commerce-and-b2b-nextfaster-ecommerce','NextFaster'),
    ('os-dashboards-and-saas-tabler','Tabler'),
]
STUDIO_MEDIA = [COVERS['studio'], COVERS['field'], COVERS['posters'], COVERS['journey'], COVERS['glass']]
REPLACED = {
    'velori/index.html': 'design/wireframe/index.html',
    'concepts/orbit/index.html': 'design/scroll-study/index.html',
    'concepts/aurel/index.html': 'design/restaurant-study/index.html',
    'concepts/forme/index.html': 'design/editorial-study/index.html',
}
def asset(key):
    return 'assets/library/'+key+'.webp'
