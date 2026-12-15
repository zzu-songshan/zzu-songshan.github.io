#include <bits/stdc++.h>
using namespace std;
int main(){ 
    int x,y;
    cin >>x>>y;
    int num=0;
    vector<int> b; //动态数组的定义 
    
    for(int i=x;i<=y;i++){ //可以继续用 i。
	                       //我们学过“同一个块里重复定义同一个变量”，
						   //这里是因为另一个知识点：for 里面定义的 i 只在这个 for 循环内部有效。
						   //所以下面的for循环仍然可以用 int i 
    	if(i%400==0||(i%4==0&&i%100!=0)){
    	  b.push_back(i); //动态数组的输入 
    	  	num++; //也可以用b.size()，而不用另外开辟变量num 
		}
	
	}
	cout<<num<<'\n';
	for (int i = 0; i< b.size(); i++) { //vector 不能直接 cout。要用 for 循环逐个输出
    cout << b[i] << " "; //动态数组的输出  要用循环 
    }
	return 0;
}
