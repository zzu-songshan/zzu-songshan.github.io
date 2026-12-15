#include <bits/stdc++.h>
using namespace std;

struct Student { //struct 就是把一个学生的多项信息绑成一个整体（结构体） 
    int id;
    int chinese;
    int total;
};

bool cmp(Student a, Student b) { //如果 cmp(a, b) 返回 true，就表示 a 应该排在 b 前面。
    if (a.total != b.total) { //如果总成绩不同，用总分作排a b 的条件 
        return a.total > b.total;//a 的总分是否比 b 高？如果是，那么 a 应该排在 b 前面。
    }

    if (a.chinese != b.chinese) { //如果总成绩同，用语文作排a b 的条件 
        return a.chinese > b.chinese;//a 的语文是否比 b 高？如果是，那么 a 应该排在 b 前面。
    }
                              //如果总成绩和语文都同，用学号作排a b 的条件
    return a.id < b.id;//a 的学号是否比 b 小？如果是，那么 a 应该排在 b 前面。
    
    /*你的疑惑很准确：表面上它是几个并列 if，但因为每个 if 里面都有 return，
	  所以它实际效果就像 if-else if-else。
      关键点只有一句：
      函数一旦执行到 return，这个函数立刻结束，后面的代码不会再执行。*/
    
    
    /*先看总分是否不同
    如果不同，直接按总分判断，然后 return，函数结束
    
    如果能走到第二个 if，说明总分一定相同
    再看语文是否不同
    如果不同，按语文判断，然后 return，函数结束
    
    如果能走到最后一行，说明总分相同、语文也相同
    最后按学号判断*/
}

int main() {
    int n;
    cin >> n;

    Student stu[305];

    for (int i = 1; i <= n; i++) { //输入n 个同学的所有信息 
        int chinese, math, english;
        cin >> chinese >> math >> english;

        stu[i].id = i;
        stu[i].chinese = chinese;
        stu[i].total = chinese + math + english;
    }

    sort(stu + 1, stu + n + 1, cmp);//对 stu[1] 到 stu[n] 排序，排序规则用 cmp

    for (int i = 1; i <= 5; i++) { //按照我们设置好的顺序，输出前5个 
        cout << stu[i].id << " " << stu[i].total << '\n'; 
    }

    return 0;
}
