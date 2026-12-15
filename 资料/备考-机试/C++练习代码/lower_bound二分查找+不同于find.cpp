#include <bits/stdc++.h>
using namespace std;

int a[1000005];//1000000用代码的形式写是1e6 

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);//加快 cin 和 cout 的速度在算法竞赛、机试、OJ 题里很常见。
                    //后续可将其作为模板套，运行更快！ 
    int n, m;
    cin >> n >> m;

    for (int i = 1; i <= n; i++) {
        cin >> a[i];
    }

    while (m--) {
        int q;
        cin >> q;

        int pos = lower_bound(a + 1, a + n + 1, q) - a;//lower_bound(a + 1, a + n + 1, q)指在 a[1] 到 a[n] 里找第一个 >= q 的位置
                                                      //因为lower_bound(...) 返回的不是普通数字，而是一个位置
                                                      //对于普通数组来说，这个“位置”本质上是一个指针。
													  //所以需要lower_bound(...) - a把找到的位置转换成数组下标
											//注意减谁的问题：int pos = lower_bound(a.begin(), a.end(), x) - a.begin();//你用什么作为查找区间的起点，就减什么!!
													  //【注意：指针相减不是减地址数字，而是算“隔了几个元素”】
													  //find：普通查找，挨个找，慢，但不要求有序
                                                      //lower_bound：二分查找，快，但要求有序
													  
        if (pos <= n && a[pos] == q) { 
            cout << pos << " ";//如果位置没越界，并且这个位置上的数确实等于 q，就说明找到了
        } else {
            cout << -1 << " ";//否则输出 -1
        }
    }

    return 0;
}


//【用find的情况】： 
auto it = find(a + 1, a + n + 1, q);//auto 是让编译器自动推断变量类型，让 C++ 根据右边的返回值自己判断。 
                                   //不是所有东西都适合用 auto：没有初始值时不能用;函数返回值初学时不建议乱用 ;数组不能这样写
                                   //这里find适合用 auto，是因为 find 返回的类型比较复杂。而且这里我们关心的是它代表“位置”，不太需要手写它复杂的具体类型。
                                   
                                   
if (it != a + n + 1) { //如果 it 不等于结束位置，说明找到了；否则说明没找到。
                       //因为 find 的规则是：找到了返回目标元素的位置， 没找到返回区间结尾位置a + n + 1

    cout << it - a << " ";
} else {
    cout << -1 << " ";
}
