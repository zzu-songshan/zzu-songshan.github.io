#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;

    vector<pair<int, int>> farmer;//定义一个动态数组：数组元素是名叫farmer的pair存两个int 

    for (int i = 0; i < m; i++) {
        int p, a;
        cin >> p >> a;
        farmer.push_back({p, a});  // 存奶农的信息{单价, 数量} 放进数组 
    }

    sort(farmer.begin(), farmer.end());//从小到大排序（pair 默认先按 first 排，再按 second 排） 

    long long cost = 0;
    int need = n;

    for (int i = 0; i < m; i++) {
        int price = farmer[i].first;//每一个对应的p
        int amount = farmer[i].second;//每一个对应的a 

        int buy = min(need, amount);//min(a, b) 返回 a 和 b 里面较小的那个
                                    //在这里的意思是 如果当前奶农的牛奶够，就只买 need；
									//如果不够，就把当前奶农的 amount 全买了。

        cost += 1LL * buy * price;  //1LL 是为了把计算转成 long long，防止乘法时整数溢出。
        need -= buy; //下次需要的需要减去已经买过的 

        if (need == 0) { 
            break;
        }
    }

    cout << cost << '\n';

    return 0;
}
