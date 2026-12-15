#include <bits/stdc++.h>//DFS+ 质数 
using namespace std;

int n, k;
int a[25];
int ans = 0;

bool isPrime(int x){//isPrime 质数函数 
	if (x<2) return false;
	
	for (int i=2;i*i<=x;i++){
		if(x%i==0){
			return false;
		}
	}
	return true;
} 

void dfs(int start,int cnt,int sum){//DFS函数 （下一次从第几个数开始选，现在已经选了几个数，当前已选数字的和） 
	if(cnt==k){//函数涉及递归，选够k个数以后就不再往下选了 ，然后执行下面函数 
		if(isPrime(sum)){//开始判断当前 sum 是不是质数；
			ans++;//如果是，答案加 1；
		}
		return;//然后停止继续往下选。
	}
	
	for(int i=start;i<=n;i++){//直到选完需要选的个数 
		 dfs(i + 1, cnt + 1, sum + a[i]);
	}
}

int main(){
	cin>>n>>k;
	for(int i=1;i<=n;i++){
		cin>>a[i];
	}
	
    dfs(1, 0, 0);//从第 1 个数开始选；现在选了 0 个数；当前和是 0。

    cout << ans << '\n';
	return 0;
}
