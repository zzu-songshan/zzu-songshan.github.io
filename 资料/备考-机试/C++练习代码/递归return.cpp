#include <bits/stdc++.h>
using namespace std;

int fact(int n) {   //不使用 for、while 求 n!，最自然的新工具是：递归函数 。用return 
    if (n == 1) {
        return 1;
    }

    return n * fact(n - 1); //比如n等于3，不等于1，要先返回3*fact(2)， 
}                           //fact(2)是n等于2，不等于1，返回2*fact(1)
                            //fact(1)是n等于1，等于1,返回1
							//接着fact(1)=1;fact(2)=2*fact(1)可以反出结果 
							
int main() {
    int n;
    cin >> n;

    cout << fact(n) << '\n';

    return 0;
}
