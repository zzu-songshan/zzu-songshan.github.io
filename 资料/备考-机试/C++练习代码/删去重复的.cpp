#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;

    int a[105];//int a[N]; 不太标准，很多 OJ 里可能能过，
              //但严格 C++ 不推荐这样写。因为 N 是运行时输入的，
              //标准写法更建议：int a[105];

    for(int i = 0; i < n; i++) {
        cin >> a[i];
    }

    sort(a, a + n);//先排序，所以后续可以直接判断数i和数i+1，一样就只保留一个

    int b[105];//在这里处理重复的数，是又设置了一个数组存储无重复的一串数
                     
    int cnt = 0;

    for(int i = 0; i < n; i++) {
        if(i == 0 || a[i] != a[i - 1]) {//首先第一个数组下标是0的没办法比，然后呢就是针对重复的应该只保留一个存储在新数组里面
            b[cnt] = a[i];
            cnt++;
        }
    }

    cout << cnt << '\n';

    for(int i = 0; i < cnt; i++) {
        cout << b[i] << " ";
    }

    return 0;
}

