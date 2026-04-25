#### Data source
[わざの外国語名一覧](https://wiki.pokemonwiki.com/wiki/%E3%82%8F%E3%81%96%E3%81%AE%E5%A4%96%E5%9B%BD%E8%AA%9E%E5%90%8D%E4%B8%80%E8%A6%A7)
[とくせいの外国語名一覧](https://wiki.pokemonwiki.com/wiki/%E3%81%A8%E3%81%8F%E3%81%9B%E3%81%84%E3%81%AE%E5%A4%96%E5%9B%BD%E8%AA%9E%E5%90%8D%E4%B8%80%E8%A6%A7)
```
lines=document.querySelectorAll("#mw-content-text tbody tr")
Array.from(lines).map(
    l=>{
        if(l.children.length<8)return "!!"+l.innerText
        return [l.children[7].innerText,l.children[8].innerText,l.children[0].innerText,l.children[1].innerText,l.children[2].innerText,l.children[3].innerText,l.children[4].innerText,l.children[5].innerText,l.children[6].innerText].join('\t')
    }
).join("\n")
```

[せいかくの外国語名一覧](https://wiki.pokemonwiki.com/wiki/%E3%81%9B%E3%81%84%E3%81%8B%E3%81%8F%E3%81%AE%E5%A4%96%E5%9B%BD%E8%AA%9E%E5%90%8D%E4%B8%80%E8%A6%A7)
```
Array.from($0.children).map(tr=>`${tr.children[8].innerText}\t${tr.children[9].innerText}\t${tr.children[1].innerText}\t${tr.children[3].innerText}\t${tr.children[5].innerText}\t${tr.children[2].innerText}\t${tr.children[6].innerText}\t${tr.children[4].innerText}\t${tr.children[7].innerText}\t`).join('\n')
```

[アイテムの外国語名一覧](https://wiki.pokemonwiki.com/wiki/%E3%82%A2%E3%82%A4%E3%83%86%E3%83%A0%E3%81%AE%E5%A4%96%E5%9B%BD%E8%AA%9E%E5%90%8D%E4%B8%80%E8%A6%A7)
[きのみの外国語名一覧](https://wiki.pokemonwiki.com/wiki/%E3%81%8D%E3%81%AE%E3%81%BF%E3%81%AE%E5%A4%96%E5%9B%BD%E8%AA%9E%E5%90%8D%E4%B8%80%E8%A6%A7)
```
Array.from(document.querySelectorAll("#mw-content-text tr") ).map(tr=>`${tr.children[7].innerText}\t${tr.children[8].innerText}\t${tr.children[0].innerText}\t${tr.children[1].innerText}`).join('\n')
```

安装damage-calc开发版
```
git clone https://github.com/smogon/damage-calc/
cd damage-calc/calc
npm run build
npm link
```

在自己项目目录
npm link @smogon/calc

切换到正式版
npm unlink @smogon/calc
cd damage-calc\calc
npm unlink