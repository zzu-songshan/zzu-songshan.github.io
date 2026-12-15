#include <bits/stdc++.h>
using namespace std;

int n;
long long s[15], b[15];
long long ans = 1e18;

 //idx表示当前正在考虑第几个食材，  
void dfs(int idx, long long sour, long long bitter, bool chosen) {
    if (idx == n) {
        if (chosen) {
            ans = min(ans, llabs(sour - bitter));
        }
        return;//一旦执行 return;，当前这次 dfs 就直接结束了，所以后续不会出现s[n+1]的怪数组 
    }
    
    //回溯的妙处：下面两个dfs不会同时执行，因为它本身就又与大的dfs无缝衔接了！ 
    // 选择第 idx 种食材
    dfs(idx + 1, sour * s[idx], bitter + b[idx], true);//这里的true表示选过东西了，
                                                       //因为题目要求必须添加至少一种配料 
                                                       //满足至少一种之后就可以随便造了！ 
    // 不选择第 idx 种食材
    dfs(idx + 1, sour, bitter, chosen);//如果之前选过至少一种，那么chosen就已经改变成true了 
}

int main() {
    cin >> n;

    for (int i = 0; i < n; i++) {
        cin >> s[i] >> b[i];
    }

    dfs(0, 1, 0, false);//因为涉及酸度苦度的数组下标，所以idx等于0，从第0种开始 

    cout << ans << '\n';

    return 0;
}
