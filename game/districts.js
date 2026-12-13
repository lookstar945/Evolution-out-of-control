// Each row is 11 tiles. A route is mirrored before objects or events are placed.
// _ water   # wall   ~ pipe   i ice    * quartz    ! spore    O paired hatch
// S entry   E exit   D amber  f light  F flower    T relay    a/b plates   A/B doors
// r frog    c crab   123 sequence   + time drop
(function(root){
  const data=[
['屋顶第一盏灯','First light','捎上发光的小虫，送进红花。蓝绿管道能绕路。','Carry the fireflies to the red flower. Pipes offer a detour.',
`___..E..___
...F...#...
.##...~~~.D
..______.##
.~___..__..
.~_..f.._~.
.~_.###._~.
..._____...
.#._____..#
.f.....S...
...__...___`],
['风把水吹开了','Windfall','朝三格宽的水面试试膜翼，风来时就能起飞。','Try wings at the wide channel. Take off when the wind rises.',
`...___...E.
.f.~~~.#.F.
.#.___.#...
______~____
______~____
______~____
....#..._..
.#....#._.D
.S.##..._..
...___.#___
___f....___`],
['雨衣借给你','Borrow my scarf','围红巾的小青蛙还没回家。经过它身边就能带上它。','A frog in a red scarf is still here. Walk onto its tile to help.',
`E..__..._Dr
.#.__.F._#.
...~~...~~.
_~___##___~
.f.___..._.
...___!#._.
##.___..f_.
..._____._.
.!..~...~..
..#.S.#.##.
..._..._f..`],
['花房最后一班','Night delivery','一次带两只。碰到红花就把背上的萤火虫都送回家。','Carry two at a time. Visit the flower to release your passengers.',
`..f__..___E
.#.~~.T_...
.!._____.#.
_._..#.__~_
___..F.__~_
___#...__~_
.D._.~.__..
...__~___#f
.#.__~___..
..!.~...##.
f..__S.....`],
['房子借我一下','Lend me your house','在蓝圆盘上留下壳。光脚穿过蓝门，再按技能收回壳。','Drop your shell on the blue disc. Cross the gate and call it back.',
`.....E..___
.##.#..#_D.
.T..#..__..
....#..__..
#####A#####
.......___.
.#.__~__...
.a.__~__.#.
.#.~~..__..
....#S.....
..#...##...`],
['滑出冷藏层','Cold slide','冰面会一直滑，换上吸盘足就能逐格停下。','Ice carries you forward. Switch to suckers to stop on each tile.',
`Dii.#....E.
.##...####.
..#i#i#T.i.
#iii#i#.#i#
#.#.......#
########B##
...ii!i...T
.##i###ii#.
.S.i.i..##.
##.#i##.b..
T..iii..#..`],
['罐头里的房客','Tenant in a tin','两种门锁，只有一个壳。过门后收壳，试着搬家。','Two gates, one shell. Recall it after each gate. Look for a tenant.',
`c..__...#E.
##.~~.D.#..
T..__...ii.
#####B#####
.ii..b#T...
.###i.#.##.
...#...ii..
##A########
...ii.#...a
.##.i.!.#..
.S..#..ii..`],
['藏在冰里的洞','Under the ice','一对漩涡相通。进洞时站稳，出来后再看方向。','Blue swirls are linked. Step in, then check the far side.',
`..E#...#T..
.#.#.D.#.#.
...#...#i.O
#A###~#####
...#.~.#.a.
.#...#iii#.
..iii!...#.
#####B#####
.O.##....b.
.##..i.###.
.T...#S..T.`],
['会唱歌的石头','Singing stones','面对粉晶，换上晶簇角凿开它。凿开的路可以来回走。','Face quartz and use your crystal horn. Cleared paths stay open.',
`T..*.E.*..D
*##*###*##.
..*...*.*..
##.###.###*
...*T*...#.
.*##*##*.*.
.#.*.*.#.#*
.*.#.#.*.#.
.#...!.#.*.
.T##*S*##..
..*...*...T`],
['三拍回声','Triple echo','按灯上数字依次点亮。跳过一盏的话，回去补上就好。','Activate the numbered relays in order. You can double back.',
`3..__*...E.
.#.__..#.*.
.*.~~.##...
##_._!___~_
1..*_..*_~_
.#.____._~_
...___.#__2
_~___*..._.
_~___##.*_.
.D..*..S._.
...#..*..*.`],
['地下换乘','Interchange','红圈会伤壳。等它变回紫色再走，或者绕路。','Red rings mark a spore pulse. Cross when clear or take a detour.',
`E...#..*..2
#.#.#.*#.#.
O.*.!.##*..
####A######
3...*...a#.
*.##..#!#..
..!*..#.**.
#####*#####
.1#...!.#D.
..*.#S*.#*.
.O..#..*...`],
['地底的第二朵花','Underground bloom','晶矿里也有花。护送途中还能开隧道，别忘了给自己留退路。','Carry the fireflies through the mine. Cut a tunnel for the way back.',
`f..#E.*..D.
##*##!####*
..*...##*..
.*.#.*...#.
.#F#..#*##.
*##*#.#..*.
...*..#*#.f
###B#######
b.....!..*.
.##.#S##.#.
..f.#..*..T`],
['晚霞呼叫站','Sunset calling','把三座信标依次接通。天台上的风能送你飞得更远。','Link three relays in order. Catch a tailwind between the rooftops.',
`3..___..E..
.#.___.#.#.
...___...!2
_~_____*#._
_~_..1.__~_
_~_.#!.__~_
...______~_
.#.____....
.!.*.._.##.
..#..S_..D.
...___..#..`],
['隔街的灯','Light across the street','从一边过去，从另一边回来。注意哪里能收壳。','Go out one way and back another. Choose where to recall your shell.',
`..E#T.._..O
.#.#.#*_!#.
...*..._...
##A######_#
...#D..#..a
.#.##*#..#.
...ii!..*..
#######B###
.b.*..#...T
.##.#.ii##.
.O..#S..*..`],
['最后的萤火','Last fireflies','收拢最后的萤火，点亮信标。记得回红花边卸下乘客。','Rescue the last lights, then reach the relays. Drop passengers at the flower.',
`f.._..E.._2
.#._.###._.
..*_..F.._.
_~___!____~
_~_D..*.._~
...###.#.~~
.!.*..1#...
##A########
f..#..i.a#f
.#...#i#.*.
..*..S...!.`],
['橘子在等你','Marmalade waits','按顺序点亮 1 至 3 号灯，还有入口边的信标。你来决定把光送向哪里。','Light relays 1–3 plus the entrance beacon. Then visit Marmalade.',
`3..#.E.#..D
.#.*...*.#.
...##!##..O
#####B#####
1..*...#..b
.#.##i#.*#.
...i!..*..2
##A########
.a...#T.*..
.##.*S#.#.#
..O..!..*..`]
]
root.RainMaps=data.map(([zh,en,tip,help,s],i)=>{
 const rows=s.split('\n')
 if(rows.length!==11||rows.some(r=>r.length!==11))throw Error('Invalid district layout '+i+' '+rows.map(r=>r.length))
 return {id:i,title:[zh,en],tip:[tip,help],rows}
})
})(typeof window==='undefined'?globalThis:window)
