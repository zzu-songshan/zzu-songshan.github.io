#include <bits/stdc++.h>
using namespace std;

int main() {
    int N;
    long long C;
    cin >> N >> C;

    vector<long long> a(N);
    map<long long, long long> cnt;//map计数表写法：只存真正出现过的数字 

    for (int i = 0; i < N; i++) {
        cin >> a[i];
        cnt[a[i]]++;//记录数字 a[i] 出现的次数 
    }

    long long ans = 0;

    for (int i = 0; i < N; i++) {
        ans += cnt[a[i] + C];//当前数当作 B，找有多少个 A = B + C
    }

    cout << ans << '\n';

    return 0;
}

//不能只会枚举所有可能，要学会用“计数表”减少重复查找。
