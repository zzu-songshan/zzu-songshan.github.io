#include <bits/stdc++.h>
using namespace std;

int main() {
	ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int N;
    long long C;
    cin >> N >> C;

    vector<long long> a(N);//普通数组不能写 .begin() 和 .end()

    for(int i = 0; i < N; i++) {
        cin >> a[i];
    }

    sort(a.begin(), a.end());  //二分查找的前提是：数组必须有序。所以这里先排序。
	                           //（用 lower_bound 查找 a 里面最接近 b[i] 时，
							   //只需要保证被查找的数组 a 有序。b 不需要排序。） 
                              //普通数组排序要写：sort(a, a + m);
                              
    long long ans = 0;

    for(int i = 0; i < N; i++) {
        long long target = a[i] + C; //对每个 B，查找有多少个 A = B + C。

        auto l = lower_bound(a.begin(), a.end(), target);//找第一个大于等于 target 的位置
        auto r = upper_bound(a.begin(), a.end(), target);//找第一个大于 target 的位置

        ans += r - l;//两者相减就是出现次数
    }

    cout << ans << '\n';

    return 0;
}
