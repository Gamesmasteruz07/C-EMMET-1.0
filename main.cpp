#include <iostream>
#include <string>
using namespace std;

void f(string command){
    int a = command.find('$');
    string prompt = command.substr(0, a);
    string num = command.substr(a+1);
    int n = stoi(num);

    if(prompt == "cout"){
        for(int i=0; i<n; i++){
            cout << "cout << \" \";\n";
        }
    }

    if(prompt == "cin"){
        for(int i=0; i<n; i++){
            cout << "cin >> ;\n";
        }
    }   

    if(prompt == "case"){
        for(int i=0; i<n; i++){
            cout << "case " << i << ": ";
            cout << "cout << \" \"; break; " << endl;
        }
    }

    if(prompt == "if"){
        for(int i=0; i<n; i++){
            cout << "if(){\n \n} \n";
        }
    }
    
    if(prompt == "elseif"){
        for(int i=0; i<n; i++){
            cout << "else if(){\n \n} \n";
        }
    }
}
void ffor(string command){
    if(command.find('(') != string::npos){
    int b = command.find('(');
    int c = command.find(',');
    int d = command.find(')');

    string start = command.substr(b+1, c-b-1);
    string end = command.substr(c+1, d-c-1);
    cout << "for(int i=" << start << "; i<" << end << "; i++){\n \n}\n";
    } else if(command.find('[') != string::npos){
        int b = command.find('[');
        int c = command.find(',');
        int d = command.find(']');

        string start = command.substr(b+1, c-b-1);
        string end = command.substr(c+1, d-c-1);
        cout << "for(int i=" << start << "; i<=" << end << "; i++){\n \n}\n";
    }
}
void kodlar(string command){
    int p = command.find('>');

    if(p != string::npos){

        string first = command.substr(0, p);
        string second = command.substr(p+1);

        int b = first.find('(');
        int d = first.find(')');

        if(first.substr(0, b) == "switch"){

            string value = first.substr(b+1, d-b-1);

            cout << "switch(" << value << "){\n";
            f(second);
            cout << "default: cout << \" \";\n}";
        }
        else if(command.substr(0, 3) == "lib"){
        command = command.substr(4);
        int p;
        while((p = command.find('>')) != string::npos){
            string library = command.substr(0, p);
            cout << "#include <" << library << ">\n";
            command = command.substr(p+1);
        }
        cout << "#include <" << command << ">\n";
        cout << "using namespace std;\n \n";
        cout << "int main(){\n \n} \n";
        }
        else {
            f(first);
            f(second);
        }
    }
}
int main() {
    string command;
    cin >> command;
    if(command.find('>') != string::npos){
        kodlar(command);
    }
    else if(command.find('$') != string::npos){
        f(command);
    }
    else if(command.substr(0, 3) == "for"){
        ffor(command);
    }
}
