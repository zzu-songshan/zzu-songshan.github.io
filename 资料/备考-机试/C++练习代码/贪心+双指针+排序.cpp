#include <bits/stdc++.h>
using namespace std;

int main() {
    int w, n;
    cin >> w >> n;

    vector<int> a(n);

    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }

    sort(a.begin(), a.end());//通过排序,使得数组第一个元素0下标对应当前最便宜的纪念品，最后一个元素对应当前最贵的 

    //用两个指针
    int l = 0;// l指向当前最便宜的纪念品
    int r = n - 1;// r指向当前最贵的纪念品
    int ans = 0;

    while (l <= r) { //循环条件是指针l要小于等于r 
        if (a[l] + a[r] <= w) {//最便宜 + 最贵 <= w  说明最贵的可以和最便宜的放一组
            l++;
            r--;//如果最便宜和最贵可以一组，就两个都用掉
        } else {//最便宜 + 最贵 > w
            r--;//如果最便宜都配不上最贵，那最贵只能自己一组
        }

        ans++;//计算组数，不管是两个人一组还是一个人一组都算一组 
    }

    cout << ans << '\n';

    return 0;
}
