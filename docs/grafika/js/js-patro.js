() => { const id = document.querySelector('.level h1 .code')?.textContent ?? document.querySelector('.path .code')?.textContent ?? 'I-0'; document.documentElement.dataset.floor = id.split('-')[0]; }
