#include <bits/stdc++.h>
using namespace std;
 
//把一个整数字符串反转，并去掉反转后开头多余的 0
string revInt(string s) {  //定义一个函数，名字叫 revInt，它接收一个 string 类型的参数 s，最后返回一个 string
    reverse(s.begin(), s.end());

    while (s.size() > 1 && s[0] == '0') {  
        s.erase(s.begin()); //删除  (字符串第一个字符)
        
    return s;  //因为要返回结果，所以不是void，这里是返回string 
}

string revDecimalPart(string s) {
    reverse(s.begin(), s.end());//s.end()不是最后一个字符，而是：最后一个字符后面的位置

    while (s.size() > 1 && s.back() == '0') { //s.back() 是字符串 s 的最后一个字符 
        s.pop_back();  //没有用 s.erase()，只是因为 s.pop_back();更直观的表示的删除最后一个字符
    }

    return s;
}

int main() {
    string s;
    cin >> s;

    if (s.find('.') != string::npos) {//表示如果在字符串 s 里找到了小数点 .，就进入这个 if （string::npos 可以理解为字符串查找失败时返回的特殊值。）
	//（:: 叫做 作用域解析运算符。 先不要被名字吓到。你可以先理解成：东西里面的某个成员。） 
        int pos = s.find('.');//在字符串 s 里面查找字符 '.' 第一次出现的位置，（把第一次出现的位置，就是下标对应的值定义为pos） 

        string left = s.substr(0, pos);//表示从下标 0 开始，截取 pos 个字符。
        string right = s.substr(pos + 1);//表示从pos后一个位置也就是小数点后一个位置截取到末尾 

        cout << revInt(left) << "." << revDecimalPart(right) << '\n';
    }
    else if (s.find('/') != string::npos) {
        int pos = s.find('/');

        string left = s.substr(0, pos);
        string right = s.substr(pos + 1);

        cout << revInt(left) << "/" << revInt(right) << '\n';
    }
    else if (s.find('%') != string::npos) {
        string num = s.substr(0, s.size() - 1);

        cout << revInt(num) << "%" << '\n';
    }
    else {
        cout << revInt(s) << '\n';
    }

    return 0;
}
