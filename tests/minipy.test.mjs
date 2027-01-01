import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const code = readFileSync(new URL('../shared/minipy.js', import.meta.url), 'utf8');
vm.runInThisContext(code, { filename: 'minipy.js' });
const pyVer = spawnSync('python3', ['--version'], { encoding: 'utf8' });
const hasPython = !pyVer.error && pyVer.status === 0;
const runPython = globalThis.runPython;

const A = [
String.raw`print(0.1+0.2)`,
String.raw`print(round(2.5), round(3.5), round(-2.5), round(0.5))`,
String.raw`print(-7//2, -7%3, 7//-2, 7%-3)`,
String.raw`print(7/2, 6/2, 1/3)`,
String.raw`print(1e16)`,
String.raw`print(1e15)`,
String.raw`print(0.0001, 0.00001, 1.5e-7)`,
String.raw`print(2+3*4, (2+3)*4, 2**3**2, -2**2, (-2)**2)`,
String.raw`print(10-4-3, 100/10/2, 17%5, 17.5%2)`,
String.raw`print(1.5+2.25, 3*0.5, 10.0//3, -10.0//3, -10.0%3)`,
String.raw`print(9007199254740991)`,
String.raw`x=5
print(x, x+1, -x, +x)`,
String.raw`print(True, False, None)`,
String.raw`print(True+1, True*5, False+0.5)`,
String.raw`print(1==1.0, True==1, False==0, None==None, None==0)`,
String.raw`print(1<2<3, 3>2>1, 1<2>5, 1<=1<2)`,
String.raw`print(not True, not 0, not '', not [])`,
String.raw`print(0 or 'x', '' or 5, 3 and 4, 0 and 4, None or False)`,
String.raw`def t():
 print('called')
 return True
print(False and t())
print(True or t())`,
String.raw`print('a' in 'abc', 'x' not in 'abc', 2 in [1,2,3], 'k' in {'k':1})`,
String.raw`print(2 in [1,2,3], 5 in [1,2,3])`,
String.raw`a=1
a+=4
a-=2
a*=3
a//=2
a%=4
a**=3
print(a)`,
String.raw`a,b=1,2
a,b=b,a
print(a,b)`,
String.raw`a=[1,2]
b=a
b.append(3)
print(a,b)`,
String.raw`(a,(b,c))=(1,(2,3))
print(a,b,c)`,
String.raw`a=[1,2,3]
b=a[0]+10
a[0]=b
print(a)`,
String.raw`d={'x':1}
d['x']=d['x']+5
d['y']=2
print(d)`,
String.raw`s='abc'
print(s+'d', s*3, 2*s)`,
String.raw`a=[1,2]
print(a+[3], a*2, [0]*3, a*0, a*-1)`,
String.raw`t=(1,2)
print(t+(3,), t*2, (1,), ())`,
String.raw`print('Hello'[0], 'Hello'[-1], 'Hello'[1:4], 'Hello'[:2], 'Hello'[3:])`,
String.raw`print('abcdef'[1:4], 'abcdef'[-3:])`,
String.raw`print([1,2,3,4,5][1:4], (1,2,3)[-2:])`,
String.raw`a=[1,2,3,4]
print(a[1:3], a[:2])`,
String.raw`print([1,2,3,4][2:])`,
String.raw`print('abcdef'[10:20], 'ab'[5:], [1][5:10])`,
String.raw`if 3>2:
 print('yes')
elif 3>1:
 print('elif')
else:
 print('no')`,
String.raw`x=2
if x==1:
 print(1)
elif x==2:
 print(2)
else:
 print(3)`,
String.raw`if False: print(1)
print(2)`,
String.raw`i=0
while i<5:
 i+=1
 if i==3:
  continue
 if i==5:
  break
 print(i)`,
String.raw`total=0
i=1
while i<=100:
 total+=i
 i+=1
print(total)`,
String.raw`for i in range(5):
 print(i, end=' ')
print()`,
String.raw`for i in range(2,10,3):
 print(i)`,
String.raw`for i in range(5,0,-1):
 print(i)`,
String.raw`for c in 'abc':
 print(c)`,
String.raw`for k in {'a':1,'b':2}:
 print(k)`,
String.raw`for i,x in enumerate(['a','b']):
 print(i,x)`,
String.raw`for i,x in enumerate('xy'):
 print(i,x)`,
String.raw`for a,b in zip([1,2,3],'ab'):
 print(a,b)`,
String.raw`for k,v in {'a':1,'b':2}.items():
 print(k,v)`,
String.raw`for i in range(3):
 for j in range(2):
  print(i,j)`,
String.raw`for i in range(3):
 if i==1:
  break
print('end')`,
String.raw`i=0
while i<2:
 i+=1
print(i)`,
String.raw`def add(a,b):
 return a+b
print(add(2,3))`,
String.raw`def greet(name='世界'):
 return 'こんにちは ' + name
print(greet())
print(greet('Python'))`,
String.raw`def f(x, y=10):
 return x+y
print(f(1, y=2), f(1))`,
String.raw`def fact(n):
 if n<=1:
  return 1
 return n*fact(n-1)
print(fact(10))`,
String.raw`def fib(n):
 if n<2:
  return n
 return fib(n-1)+fib(n-2)
print(fib(12))`,
String.raw`x=10
def f():
 x=3
 return x
print(f(), x)`,
String.raw`x=10
def f():
 return x+1
print(f())`,
String.raw`def outer():
 y=5
 def inner():
  return y*2
 return inner()
print(outer())`,
String.raw`def outer():
 y=5
 def inner():
  return y
 return inner
print(outer()())`,
String.raw`def make():
 box=[0]
 def inc():
  box[0]+=1
  return box[0]
 return inc
f=make()
print(f(), f(), f())`,
String.raw`def f(x=[]):
 x.append(1)
 return x
print(f())
print(f())`,
String.raw`def f():
 pass
print(f())`,
String.raw`def f():
 return
print(f())`,
String.raw`def pair():
 return 1,2
a,b=pair()
print(a,b,pair())`,
String.raw`x=0
def setx():
 x=5
setx()
print(x)`,
String.raw`def f(n):
 total=0
 for i in range(n):
  total+=i
 return total
print(f(10))`,
String.raw`def even(n):
 if n==0:
  return True
 return odd(n-1)
def odd(n):
 if n==0:
  return False
 return even(n-1)
print(even(10), odd(7))`,
String.raw`try:
 print(1//0)
except ZeroDivisionError:
 print('zero')`,
String.raw`try:
 print(1/0)
except Exception:
 print('caught')`,
String.raw`try:
 x=[1]
 print(x[5])
except IndexError:
 print('caught')`,
String.raw`try:
 print(int('abc'))
except ValueError:
 print('bad')`,
String.raw`try:
 print('a'+1)
except TypeError:
 print('type')`,
String.raw`try:
 print(1)
except ValueError:
 print('no')`,
String.raw`try:
 d={}
 print(d['x'])
except KeyError:
 print('key')`,
String.raw`def f():
 try:
  return 1//0
 except ZeroDivisionError:
  return 9
print(f())`,
String.raw`try:
 try:
  print([1][3])
 except IndexError:
  print('inner')
 print('after')
except Exception:
 print('outer')`,
];

const B = [
String.raw`print('AbC'.upper(), 'AbC'.lower())`,
String.raw`print('  hi  '.strip(), ' xx '.strip())`,
String.raw`print('a,b,c'.split(','))`,
String.raw`print('a  b\tc'.split())`,
String.raw`print('a::b::c'.split('::'))`,
String.raw`print('-'.join(['a','b','c']))`,
String.raw`print(''.join(['x','y']))`,
String.raw`print('aaa'.replace('a','b'))`,
String.raw`print('abc'.replace('','-'))`,
String.raw`print('hello'.find('ll'), 'hello'.find('x'))`,
String.raw`print('aaa'.count('a'), 'aaa'.count('aa'))`,
String.raw`print('hello'.startswith('he'), 'hello'.endswith('lo'))`,
String.raw`print('123'.isdigit(), '12a'.isdigit(), ''.isdigit(), '１２'.isdigit())`,
String.raw`print('1２3'.isdigit(), '12a'.isdigit())`,
String.raw`print('Ab1'.upper().lower())`,
String.raw`a=[3,1,2]
a.append(4)
a.insert(1,9)
print(a)`,
String.raw`a=[1,2,3]
print(a.pop(), a.pop(), a)`,
String.raw`a=[1,2,3]
print(a.pop())
print(a)`,
String.raw`a=[1,2,2,3]
a.remove(2)
print(a)`,
String.raw`a=[3,1,2]
a.sort()
print(a)
a.reverse()
print(a)`,
String.raw`a=[1,2,3]
a.reverse()
print(a)`,
String.raw`a=['bb','a','ccc']
a.sort()
print(a)`,
String.raw`a=['pear','apple']
a.sort()
print(a)`,
String.raw`a=[5,6,5,7]
print(a.index(5), a.count(5))`,
String.raw`a=[1,2]
print(a)
a.append([9])
print(a)`,
String.raw`a=[[1],[2]]
b=a[:]
b.append([3])
b[0].append(9)
print(a)
print(b)`,
String.raw`a=[1,2]
b=a
b+=[3]
print(a,b)`,
String.raw`a=[1,2]
b=a
b=b+[3]
print(a,b)`,
String.raw`a=[[1]]
b=a*2
b[0].append(9)
print(a,b)`,
String.raw`d={'a':1,'b':2}
print(d.get('a'), d.get('x'))`,
String.raw`d={'a':1,'b':2}
print(list(d.keys()), list(d.values()), list(d.items()))`,
String.raw`d={'a':1,'b':2}
print(d.pop('a'), d)`,
String.raw`d={'a':1,'x':2}
print(d.pop('x'), d)`,
String.raw`d={}
d['b']=2
d['a']=1
d['b']=20
print(d)
print(list(d))`,
String.raw`d={'a':1,'b':2}
d.pop('a')
d['a']=9
print(list(d))`,
String.raw`print({'a':1,'b':2}=={'b':2,'a':1})`,
String.raw`print(len('hello'), len([1,2]), len({'a':1}), len((1,2,3)), len(range(5)))`,
String.raw`print(list(range(3)), list('ab'), list({'x':1,'y':2}))`,
String.raw`print(dict([['a',1],['b',2]]), dict(a=1))`,
String.raw`print(str(123), str(1.5), str(True), str(None), str([1,'a']))`,
String.raw`print(int('42'), int('  -7  '), int(3.9), int(-3.9), int(True))`,
String.raw`print(float('1.5'), float('.5'), float(3), float('1e3'), float(True))`,
String.raw`print(bool(1), bool(0), bool('x'), bool(''), bool([]), bool(None))`,
String.raw`print(abs(-5), abs(5), abs(-2.5), abs(True))`,
String.raw`print(min(3,1,2), max(3,1,2), min([3,1,2]), max('abc'))`,
String.raw`print(sum([1,2,3]), sum(range(5)), sum([]), sum([1,2]))`,
String.raw`print(sorted([3,1,2]), sorted('cba'), sorted([1,2]))`,
String.raw`print(sorted(['bb','a']))`,
String.raw`print(list(reversed([1,2,3])), list(reversed('ab')), list(reversed(range(3))))`,
String.raw`print(min([1,2]), max([7,9]))`,
String.raw`print(sum([1.5,2.5]))`,
String.raw`print(round(3.14159, 2), round(1234, 1), round(2.675, 2))`,
String.raw`print(round(15.5), round(25.5), round(123.456, 1))`,
String.raw`print(list(enumerate('ab')), list(zip([1,2],[3,4])))`,
String.raw`for i,x in enumerate('ab'):
 print(i,x)`,
String.raw`print('x', 'y', sep='-')`,
String.raw`print('x', end='')
print('y')`,
String.raw`print()`,
String.raw`x=3.14159
print(f'{x:.2f}')`,
String.raw`print(f"{2.5:.0f} {3.5:.0f} {0.125:.2f} {0.375:.2f}")`,
String.raw`print(f'{42:d} {42:03d} {42:5d} {-7:03d}')`,
String.raw`print(f'{42:d} {-42:d}')`,
String.raw`print(f"{'hi':5} {42:5}")`,
String.raw`x=5
print(f'x={x} x+1={x+1}')`,
String.raw`print(f'{1e16} {0.00001} {100.0}')`,
String.raw`print(f'{1234.5678:10.2f}')`,
String.raw`print(f'{3.14159:.1f} {12345:.2f}')`,
String.raw`print(f'{0.25:.2f} {1.5:.1f}')`,
String.raw`print(f'{255:d} {8:d} {5:d}')`,
String.raw`print(f'{1.5:8.2f}')`,
String.raw`name='Python'
print(f'{name:10s}len={len(name)}')`,
String.raw`# comment only
x=1 # trailing
print(x)`,
String.raw`x=1
y=2
print(x+y)`,
String.raw`x=(1+
2)
print(x)`,
String.raw`x=1+\
2
print(x)`,
String.raw`s='line1 line2'
print(s)`,
String.raw`print("a\tb\nc")`,
String.raw`print('\\x41')`,
String.raw`print('\\n')`,
String.raw`print('日本語😀', len('あいう'), 'あいう'[1])`,
String.raw`print('😀a'[1], len('😀a'))`,
String.raw`print(['a\'b', 'a"b', "a'\"b"])`,
String.raw`print(["x\ny", '\t', 'é', '😀'])`,
String.raw`words=['one','two']
print(words)
print({'k': words})`,
String.raw`print([1, [2, 3], (4, 5), {'a': [6]}])`,
String.raw`print((1,), (), (1,2)==(1,2), [1,2]<[1,3])`,
String.raw`print('abc'<'abd', 'abc'=='abc', 'b'>'a')`,
String.raw`print([1,2]==[1,2], [1,2]!=[2,1], {'a':1}=={'a':1})`,
String.raw`print(1==None, None==None, 'a'!='b')`,
String.raw`if 'x':
 print(1)
if []:
 print(2)
if [0]:
 print(3)`,
String.raw`print(sorted([2,10,1]), sorted(['10','2','1']))`,
String.raw`a=[2,1]
b=sorted(a)
print(a,b)`,
String.raw`for i in range(0):
 print(i)
print('done')`,
String.raw`i=10
while i<5:
 print(i)
print('end')`,
String.raw`total=0
for x in [1,2,3,4]:
 total+=x
print(total)`,
];

const C = [
{src:String.raw`n=input()
print(n+'!')`, input:['hi']},
{src:String.raw`a=int(input())
b=int(input())
print(a+b)`, input:['3','4']},
{src:String.raw`name=input()
print(name)`, input:['太郎']},
{src:String.raw`a=input()
b=input()
print(a,b)`, input:['only']},
String.raw`print(unknown_name)`,
String.raw`x=1
print(y)`,
String.raw`print(1+'a')`,
String.raw`print(len(1))`,
String.raw`print(1//0)`,
String.raw`print(1%0)`,
String.raw`print(0**-1)`,
String.raw`a=[1]
print(a[5])`,
String.raw`print('ab'[9])`,
String.raw`d={'a':1}
print(d['b'])`,
String.raw`print(int('abc'))`,
String.raw`print(float('1.2.3'))`,
String.raw`a=[1]
a.remove(9)`,
String.raw`a=[1]
print(a.index(9))`,
String.raw`print(range(1,5,0))`,
String.raw`print('abc'[1.5:])`,
String.raw`print(''.split(''))`,
String.raw`print(min([]))`,
String.raw`print(1e308**2)`,
String.raw`print(float(10**400))` ,
String.raw`x = `,
String.raw`if True print(1)`,
String.raw`if True:
print(1)`,
String.raw`if True:
 print(1)
  print(2)`,
String.raw`x="abc
print(x)`,
String.raw`1=2`,
String.raw`print('a'.foo)`,
String.raw`print([1].foo)`,
String.raw`x=1
x()`,
String.raw`for i in 5:
 print(i)`,
String.raw`print({[1]:2})`,
String.raw`print(None<1)`,
String.raw`print([1]+(1,))`,
String.raw`print(1 in 5)`,
String.raw`def f(a,b):
 return a
print(f(1))`,
String.raw`def f(a):
 return a
print(f(1,2))`,
String.raw`def f(a):
 return a
print(f(b=1))`,
String.raw`print('a'-'b')`,
String.raw`print(-'a')`,
String.raw`print([1,2]['a'])`,
String.raw`x=1
print(x[0])`,
String.raw`a=(1,2)
a[0]=9`,
String.raw`try:
 print(1//0)
except ValueError:
 print('no')`,
String.raw`print(1/0.0)`,
String.raw`print(5.0//0)`,
String.raw`print(int(''))`,
String.raw`print(float(''))`,
String.raw`a=[]
print(a.pop())`,
String.raw`print(sorted([1,'a']))`,
String.raw`break`,
String.raw`return 1`,
String.raw`print((1,2) + [3])`,
String.raw`print('a' * 'b')`,
String.raw`print(2.5 % 0)`,
];

const D = [
{src:String.raw`a = int(input("一つ目: "))
b = int(input("二つ目: "))
print(f"{a} ÷ {b} = {a/b:.2f} あまり {a%b}")`, input:['12', '3']},
{src:String.raw`x = input("名前: ")`, input:[]},
String.raw`d = {"りんご": 120}
print(d.get("もも"), d.get("もも", 0))`,
String.raw`for i, x in enumerate(["a", "b"], 1):
 print(i, x)`,
String.raw`a = [1, 2, 3]
print(a.pop(0), a.pop(-1), a)`,
String.raw`print(sum([1, 2], 10))`,
String.raw`c = 0
def f():
    c = c + 1
f()`,
String.raw`a = [3, 1, 2]
a.append(9); a.sort(); print(a)`,
String.raw`if True: print(1); print(2)`,
String.raw`print(3 if 2 > 1 else 4)`,
String.raw`n = 27; k = 0
while n != 1:
    n = n // 2 if n % 2 == 0 else 3*n+1
    k += 1
print(k)`,
String.raw`print(type(3), type("a"), type(3.0), type([]), type(True))`,
String.raw`print(type({}), type((1,)), type(None))`,
String.raw`print("a"`,
String.raw`x = [1, 2
print(x)`,
String.raw`def f(:
    pass`,
{src:"if True:\n\tprint(\"tab\")\n        print(\"bad\")", input:[]},
String.raw`print(f"{1234567:,}")`,
String.raw`print(f"{1234567.89:,.2f}")`,
String.raw`print(sorted([3, 1, 2], reverse=True))`,
String.raw`print([1, 2, 3, 4][::-1], "abcdef"[::2], "abcdef"[4:1:-1])`,
String.raw`assert 1 < 2
print('ok')`,
String.raw`assert 1 == 2, 'ちがいです'`,
String.raw`d = {}
try:
 print(d['x'])
except LookupError:
 print('なし')`,
String.raw`try:
 print([1, 2][5])
except LookupError:
 print('範囲の外です')`,
String.raw`try:
 print(1 // 0)
except ArithmeticError:
 print('計算のエラーです')`,
String.raw`import math
print(math.sqrt(16), math.floor(2.7), math.ceil(2.1))`,
String.raw`import math as m
print(m.pow(2, 3), m.gcd(12, 18), m.fabs(-2.5))`,
String.raw`from math import sqrt, pi
print(sqrt(9), pi > 3.14)`,
String.raw`from math import *
print(floor(9.9), ceil(9.1))`,
String.raw`from math import xyz`,
String.raw`import math
print(math.pow(0,-1))`,
String.raw`import math
print(math)`,
String.raw`def f():
 return f()
try:
 f()
except RuntimeError:
 print('深すぎ')`,
];
const CASES = [...A, ...B, ...C, ...D].map(c => typeof c === 'string' ? { src: c, input: [] } : c);

test('ケースが150本以上ある', () => {
  assert.ok(CASES.length >= 150, 'cases=' + CASES.length);
});

test('ファイルの決まり', () => {
  assert.ok(statSync(new URL('../shared/minipy.js', import.meta.url)).size <= 56 * 1024);
  assert.ok(code.startsWith('(function(){'));
  assert.ok(code.trimEnd().endsWith('})();'));
  assert.ok(!code.includes('ev' + 'al('));
  assert.ok(!code.includes('new Fun' + 'ction'));
  assert.ok(!code.includes('</scr' + 'ipt>'));
  assert.ok(!code.includes('sha' + 'red:'));
  assert.equal(typeof runPython, 'function');
});

test('入口の形', () => {
  const r = runPython("x=2\nprint(x*3)");
  assert.deepEqual(Object.keys(r).sort(), ['error', 'out', 'printed', 'trace', 'vars']);
  assert.equal(r.out, '6\n');
  assert.deepEqual(r.vars, { x: '2' });
  assert.equal(r.error, null);
  assert.ok(Array.isArray(r.trace));
  assert.equal(r.trace[0].line, 1);
  assert.equal(r.trace[0].vars.x, '2');
  assert.equal(r.trace[0].out, '');
  assert.equal(r.trace[1].out, '6\n');
  assert.equal(r.trace[1].call, null);
});

test('呼び出し中のトレース', () => {
  const r = runPython("def f():\n return 7\nprint(f())");
  assert.equal(r.error, null);
  assert.ok(r.trace.some(t => t.line === 2));
  assert.ok(r.trace.every(t => t.call === null));
});

test('maxTrace', () => {
  const r = runPython("for i in range(10):\n print(i)", { maxTrace: 3 });
  assert.equal(r.error, null);
  assert.ok(r.trace.length <= 3);
});

test('無限ループを止める', () => {
  const r = runPython("while True: pass", { maxSteps: 50 });
  assert.ok(r.error);
  assert.equal(r.error.line, 1);
  assert.match(r.error.message, /多すぎます/);
});

test('安全な整数を超える', () => {
  const r = runPython("print(9007199254740991+1)");
  assert.equal(r.error.type, 'OverflowError');
  assert.equal(r.error.line, 1);
});

test('対応外の書き方', () => {
  const cases = [
    ["for i in range(3):\n print(i)\nelse:\n print(1)", 3],
    ["def f():\n global c\n pass", 2],
    ["print('a'.zfill(3))", 1],
    ["print(pow(2, 3))", 1],
    ["print(divmod(7, 2))", 1],
    ["print(f\"{'a':>5}\")", 1],
    ["print(f'{0.256:.1%}')", 1],
    ["class Foo:\n pass", 1],
    ["x=lambda a:a", 1],
    ["x=[i for i in range(3)]", 1],
    ["a=[1]\nprint(a.extend([2]))", 2],
    ["x=[1,2]\ndel x[0]", 2],
  ];
  for (const [src, line] of cases) {
    const r = runPython(src);
    assert.ok(r.error, src);
    assert.equal(r.error.line, line, src);
    assert.ok(r.error.message.includes('この教材では使えない書き方です'), r.error.message);
  }
});

test('ダミーモジュールとassert', () => {
  assert.equal(runPython("import os").error.type, 'ModuleNotFoundError');
  assert.equal(runPython("assert 1 == 2").error.type, 'AssertionError');
  assert.equal(runPython("from math import xyz").error.type, 'ImportError');
});

test('空のプログラム', () => {
  const r = runPython('');
  assert.deepEqual(r, { out: '', printed: '', vars: {}, trace: [], error: null });
});

if (!hasPython) {
  test('python3 との比較', { skip: 'python3 がありません' }, () => {});
} else {
  for (let idx = 0; idx < CASES.length; idx++) {
    const c = CASES[idx];
    const first = c.src.split('\n').find(s => s.trim()) || '';
    test('case ' + (idx + 1) + ': ' + first.slice(0, 40), () => {
      const inputText = c.input && c.input.length ? c.input.join('\n') + '\n' : '';
      const py = spawnSync('python3', ['-c', c.src], { input: inputText, encoding: 'utf8', timeout: 5000 });
      assert.ok(!py.error, String(py.error));
      const r = runPython(c.src, { input: c.input || [], maxSteps: 20000 });
      assert.equal(r.out, py.stdout, 'stdout mismatch\nsrc:\n' + c.src + '\nstderr:\n' + py.stderr);
      if (py.status === 0) {
        assert.equal(r.error, null, 'unexpected error\nsrc:\n' + c.src);
      } else {
        assert.ok(r.error, 'expected error, py=' + py.status + '\n' + py.stderr + '\nsrc:\n' + c.src);
        const errLines = py.stderr.split('\n').filter(s => s.trim());
        const last = errLines[errLines.length - 1] || '';
        const m = /^([\w.]+)/.exec(last);
        const pyType = m ? m[1].split('.').pop() : '';
        const lineMatches = [...py.stderr.matchAll(/File "<string>", line (\d+)/g)];
        const pyLine = lineMatches.length ? Number(lineMatches[lineMatches.length - 1][1]) : null;
        assert.equal(r.error.type, pyType, 'error type\nsrc:\n' + c.src + '\nstderr:\n' + py.stderr);
        assert.equal(r.error.line, pyLine, 'error line\nsrc:\n' + c.src + '\nstderr:\n' + py.stderr);
      }
    });
  }
}

test('printed は input の案内文を含まず print の出力だけを返す', () => {
  const r = runPython('a = int(input("数: "))\nprint(a + 1)', { input: ['4'] });
  assert.equal(r.out, '数: 5\n');
  assert.equal(r.printed, '5\n');
});
