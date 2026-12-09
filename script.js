const menuData = {
  meat: [
    { name: '미박삼겹살', detail: '180g · 솥뚜껑의 풍미를 가장 잘 느끼는 한 점', price: '13,000원' },
    { name: '특목살', detail: '180g · 담백하고 탄탄한 육즙', price: '13,000원' },
    { name: '갈비본살', detail: '150g · 고소한 마블링과 부드러운 식감', price: '19,000원' },
    { name: '미나리', detail: '향긋하게 곁들이는 솥뚜껑 별미', price: '5,000원' }
  ],
  meal: [
    { name: '공기밥', detail: '따끈한 밥 한 공기', price: '1,000원' },
    { name: '도가니된장', detail: '구수하게 끓여낸 된장찌개', price: '3,000원' },
    { name: '비빔면', detail: '매콤새콤 입맛 돋우는 비빔면', price: '3,000원' },
    { name: '물냉면', detail: '시원하고 깔끔한 마무리', price: '5,000원' },
    { name: '회냉면', detail: '새콤달콤 매콤한 별미 냉면', price: '5,000원' }
  ],
  drink: [
    { name: '음료', detail: '탄산음료', price: '2,000원' },
    { name: '소주', detail: '좋은 사람과 기분 좋은 한 잔', price: '4,500원' },
    { name: '맥주', detail: '시원하게 즐기는 생맥의 맛', price: '5,000원' }
  ]
};
const menuList = document.querySelector('.menu-list');
const tabs = [...document.querySelectorAll('.menu-tab')];
function showMenu(category) {
  menuList.innerHTML = menuData[category].map(item => `
    <article class="menu-item">
      <div><h3>${item.name}</h3><p>${item.detail}</p></div>
      <strong>${item.price}</strong>
    </article>`).join('');
  tabs.forEach(tab => {
    const selected = tab.dataset.category === category;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-selected', String(selected));
  });
}
tabs.forEach(tab => tab.addEventListener('click', () => showMenu(tab.dataset.category)));
showMenu('meat');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  navLinks.classList.toggle('open', open);
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', '메뉴 열기');
}));
const floatingHome = document.querySelector('.floating-home');
function updateHomeButton() {
  floatingHome.classList.toggle('visible', window.scrollY > 120);
}
window.addEventListener('scroll', updateHomeButton, { passive: true });
updateHomeButton();
