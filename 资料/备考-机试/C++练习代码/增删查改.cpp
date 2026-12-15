#include <bits/stdc++.h>
using namespace std;

int main() {  //注意这道题的意思是下面的操作是在上一个操作的基础上，而不是从初始字符串开始 
    int q;
    string s;

    cin >> q;
    cin >> s;

    while (q--) { //q--不等于0就可以执行，直到没有执行次数就不执行了 
        int op; //有 q 次操作，每次操作的类型只能是 1、2、3、4 这四种之一
        cin >> op;// cin >> 默认把空格、换行、Tab 都当作分隔符，所以不用在意输入空格换行啥的 

        if (op == 1) { 
            string str; //每个大括号内部是一个小房间。小房间里的变量，出了房间就没了。所以不同块里可以重复定义同名变量（所以下面可以继续string str;) 
            cin >> str;

            s += str; //指把 str 拼到 s 的后面。 

            cout << s << '\n';
        }
        else if (op == 2) {
            int a, b;
            cin >> a >> b; 
            
            //substr 不会自动修改原字符串，必须赋值回 s。注意下面是对的，但是只写s.substr(a, b);是不对的，要有s= 
            s = s.substr(a, b);//从下标 a 开始，截取 b 个字符（截取结果包括下标为a的这个元素） 

            cout << s << '\n';
        }
        else if (op == 3) {
            int a;
            string str; //要出入的字符串str   
            cin >> a >> str;

            s.insert(a, str); //在下标 a 这个字符前面插入 str (嗯嗯，下标a对应的元素前面） 

            cout << s << '\n';
        }
        else if (op == 4) {
            string str;
            cin >> str;

            size_t pos = s.find(str); //在 s 里查找 str 第一次出现的位置
                                     //find 不只能找单个字符，也能找一整段连续字符串。对于找字符串也就是默认要找字符串的第一个字符的位置了） 

            if (pos == string::npos) { //==的时候表示查找失败 
                cout << -1 << '\n'; //如果没找到，返回-1
            } else {
                cout << pos << '\n'; //如果找到了，返回位置
            }
        }
    }

    return 0;
}
