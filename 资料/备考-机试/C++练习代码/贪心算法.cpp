#include <bits/stdc++.h>
using namespace std;//贪心 ：每一步都选择当前看来最优的方案，并且这个局部最优选择最终能推出全局最优答案 

struct Person {//构造结构体：存每个人的信息
    int id;
    int time;
};

bool cmp(Person a, Person b) {//自定义排序规则
    if (a.time != b.time) {
        return a.time < b.time;//当接水时间不相等的时候返回时间小的
    }
    return a.id < b.id;//当接水时间相等的时候返回位置小的
}

int main() {
	int n;
	cin >>n;
	
	vector<Person> p(n); //运用动态数组 
	
	for (int i = 0; i < n; i++) { 
        cin >> p[i].time;
        p[i].id = i + 1;
    }
    sort(p.begin(), p.end(), cmp);//意思按照自定义函数cmp的形式排序 
    
    //接着开始处理等待的平均时间的问题（t的范围是小于1e6，所以应该用long long ) 
    long long sumTime = 0;//当前人的等总待时间 （不包括自己的节水时间） 
    long long totalWait = 0;//前面所有人接水时间的总和 
    
	for (int i = 0; i < n; i++) {
        cout << p[i].id << " ";

        totalWait += sumTime; //这个指的是第i个人和i前面的人要等待的时间 
        sumTime += p[i].time;//不能反！ （这个指的是第i+1个人要等待的时间 ） 
    }

    cout << '\n';

    double avg = 1.0 * totalWait / n;
    cout << fixed << setprecision(2) << avg << '\n';// 精确到小数点后两位

    return 0;
}


/*读入数据
保存原编号
sort 按贪心规则排序
按排序后的顺序计算答案
输出*/
