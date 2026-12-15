#include <bits/stdc++.h>
using namespace std; //50
     
    /*求质数经常用下面这个isPrime函数封装
	 “isPrime 封装” 在 C++ 中，
	 通常指的是把判断一个数是否为质数（prime number）的逻辑
	 写在一个单独的函数里，然后在主程序里调用这个函数，
	 、而不是每次都写一大段判断逻辑。这样做的优点就是模块化、
	 复用性强、让代码更清晰。*/
	 
	bool isPrime(int x){
		if(x<2)return false;
		
		for(int i=2;i*i<=x;i++){
			if(x%i==0){
				return false;
			}
		}
		return true;
	} //定义了一个函数是质数返回true，不是质数返回false 
	
	int main(){
		int L;
		cin>>L;
		
		int sum=0;
		int cnt=0;
		
		for(int i=2;;i++) {
			if(isPrime(i)){ //这一行意思是当返回true开始下面的判断语句 
				if(sum+i>L){
					break; //如果质数和大了就不用输出了  
				}
				cout <<i<<'\n'; //输出每一个质数 
				sum+=i;  //因为是质数所以要加到sum里 
				cnt++; //计质数个数 
			}
		}
		cout <<cnt<<'\n';
	
   return 0;
} 
